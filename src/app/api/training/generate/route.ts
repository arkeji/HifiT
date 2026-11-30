import { NextResponse } from "next/server";
import { GoogleGenAI, Type } from "@google/genai";
import { getAuthenticatedUser } from "@/lib/supabase/auth-server";
import type {
  Database,
  SessionExerciseItem,
  TrainingCycleSessionPlan,
} from "@/types/database";

type ExerciseRow = Database["public"]["Tables"]["exercises"]["Row"];

function isExerciseSafe(
  ex: ExerciseRow,
  injuries: string[],
  conditions: string[],
  equipment: string[]
): boolean {
  const userRisks = new Set([...injuries, ...conditions].map((s) => s.toLowerCase()));
  for (const contra of ex.contraindications ?? []) {
    if (userRisks.has(contra.toLowerCase())) {
      return false;
    }
  }

  const req = ex.required_equipment ?? [];
  if (req.length === 0) return true;
  if (equipment.includes("gimnasio_completo")) return true;

  const eqSet = new Set(equipment.map((e) => e.toLowerCase()));
  return req.every((item) => eqSet.has(item.toLowerCase()));
}

export async function POST(request: Request) {
  try {
    const { user, admin } = await getAuthenticatedUser(request);

    if (!user) {
      return NextResponse.json({ error: "No autenticado" }, { status: 401 });
    }

    const body = (await request.json().catch(() => ({}))) as {
      injuriesChanged?: boolean;
    };
    const injuriesChanged = Boolean(body.injuriesChanged);

    // 1. Verificar rol admin o suscripción activa
    const [{ data: profile }, { data: sub }] = await Promise.all([
      admin.from("profiles").select("role").eq("id", user.id).maybeSingle(),
      admin
        .from("subscriptions")
        .select("*")
        .eq("user_id", user.id)
        .eq("status", "active")
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);

    const isAdmin = profile?.role === "admin";

    if (!isAdmin && !sub) {
      return NextResponse.json(
        { error: "Se requiere una suscripción activa para generar rutinas." },
        { status: 403 }
      );
    }

    // 2. Cargar perfil clínico
    const { data: clinical } = await admin
      .from("user_clinical_profiles")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();

    if (!clinical) {
      return NextResponse.json(
        { error: "Completa tu anamnesis clínica antes de generar el ciclo." },
        { status: 400 }
      );
    }

    // 3. Pre-filtrado determinístico en servidor desde exercises
    const { data: allExercises, error: exErr } = await admin
      .from("exercises")
      .select("*");

    if (exErr || !allExercises || allExercises.length === 0) {
      return NextResponse.json(
        { error: "No hay ejercicios disponibles en la base de datos." },
        { status: 500 }
      );
    }

    const safeExercises = allExercises.filter((ex) =>
      isExerciseSafe(
        ex,
        clinical.active_injuries ?? [],
        clinical.medical_conditions ?? [],
        clinical.available_equipment ?? []
      )
    );

    if (safeExercises.length < 4) {
      return NextResponse.json(
        {
          error:
            "El filtro clínico restringió demasiados ejercicios. Actualiza tu equipamiento o consulta soporte.",
        },
        { status: 400 }
      );
    }

    const safeMap = new Map(safeExercises.map((e) => [e.id, e]));
    const warmups = safeExercises.filter((e) => e.muscle_group === "calentamiento");
    const cooldowns = safeExercises.filter((e) => e.muscle_group === "flexibilidad");
    const mainPool = safeExercises.filter(
      (e) => e.muscle_group !== "calentamiento" && e.muscle_group !== "flexibilidad"
    );

    // 4. Verificar ciclo previo para invariabilidad estructural y progresión
    const { data: prevCycle } = await admin
      .from("training_cycles")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    let prevLogsSummary = "";
    if (prevCycle && !injuriesChanged) {
      const { data: prevLogs } = await admin
        .from("workout_logs")
        .select("week_number, day_number, completed_exercises, total_exercises, weights_or_progression_notes")
        .eq("cycle_id", prevCycle.id)
        .order("week_number", { ascending: true });

      prevLogsSummary = JSON.stringify({
        previous_cycle_number: prevCycle.cycle_number,
        previous_sessions_sample: (prevCycle.sessions_plan ?? []).slice(0, 4),
        previous_logs: prevLogs ?? [],
      });
    }

    const cycleNumber = prevCycle
      ? Math.max(sub?.cycle_number ?? 1, prevCycle.cycle_number + 1)
      : sub?.cycle_number || 1;

    // 5. Llamar a Gemini API (solo servidor)
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY no está configurada en el servidor." },
        { status: 500 }
      );
    }

   const ai = new GoogleGenAI({
  apiKey,
  httpOptions: { apiVersion: "v1beta" },
});

    const exerciseCatalogForPrompt = safeExercises.map((e) => ({
      id: e.id,
      name: e.name,
      muscle_group: e.muscle_group,
      hifit_technique: e.hifit_technique,
      difficulty: e.difficulty,
      progression_chain: e.progression_chain,
      progression_order: e.progression_order,
      is_conditioning: e.is_conditioning,
    }));

    const progressionRule =
      prevCycle && !injuriesChanged
        ? `INVARIABILIDAD ESTRUCTURAL Y PROGRESIÓN:
El usuario ya tiene un ciclo previo y NO reportó cambios en lesiones. Mantén la misma estructura base de patrones de movimiento (~15 repeticiones estándar) para que pueda comparar mes a mes en su Hoja de Control, escalando únicamente al siguiente progression_order dentro del mismo progression_chain disponible o incrementando tiempo/carga.
Resumen previo: ${prevLogsSummary}`
        : injuriesChanged
        ? `ADAPTACIÓN POR CAMBIO CLÍNICO:
El usuario actualizó sus lesiones o condiciones médicas. Reestructura los patrones de movimiento usando exclusivamente la lista segura filtrada.`
        : `PRIMER CICLO DEL USUARIO:
Construye la base estructural de 16 sesiones con referencia de ~15 repeticiones estándar (o segundos según técnica).`;

    const exerciseItemSchema = {
      type: Type.OBJECT,
      properties: {
        exercise_id: { type: Type.STRING },
        sets: { type: Type.INTEGER },
        reps_or_seconds: { type: Type.STRING },
        rest_seconds: { type: Type.INTEGER },
      },
      required: ["exercise_id", "sets", "reps_or_seconds", "rest_seconds"],
    };

    const sessionResponseSchema = {
      type: Type.OBJECT,
      properties: {
        sessions: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              week_number: { type: Type.INTEGER },
              day_number: { type: Type.INTEGER },
              focus_title: { type: Type.STRING },
              is_conditioning_phase: { type: Type.BOOLEAN },
              warmup: { type: Type.ARRAY, items: exerciseItemSchema },
              main_workout: { type: Type.ARRAY, items: exerciseItemSchema },
              cooldown: { type: Type.ARRAY, items: exerciseItemSchema },
            },
            required: [
              "week_number",
              "day_number",
              "focus_title",
              "is_conditioning_phase",
              "warmup",
              "main_workout",
              "cooldown",
            ],
          },
        },
      },
      required: ["sessions"],
    };

    const catalogJson = JSON.stringify(exerciseCatalogForPrompt);

    const buildWeekPrompt = (weekNumber: number) => {
      const isConditioningWeek = cycleNumber === 1 && weekNumber <= 2;
      const weekPeriodization = isConditioningWeek
        ? `SEMANA ${weekNumber} (Mes 1 — Acondicionamiento Full Body): Las 4 sesiones (días 1 a 4) DEBEN ser formato Full Body priorizando ejercicios con is_conditioning = true.`
        : `SEMANA ${weekNumber} (División Muscular HIFIT): Programa los 4 días divididos por grupos musculares (Día 1: Pectoral/Hombros, Día 2: Core, Día 3: Piernas/Tríceps, Día 4: Espalda/Bíceps, variando combinaciones según semana).`;

      return `Eres el Entrenador Virtual oficial de HIFIT (Sistema de Entrenamiento Integral de Iván Hamilton).
Genera exactamente 4 sesiones (días 1, 2, 3 y 4) exclusivamente para la SEMANA ${weekNumber} (week_number: ${weekNumber}) del ciclo #${cycleNumber}.

PERFIL: Nivel ${clinical.level} | Objetivo: ${clinical.goal} | cycle_number: ${cycleNumber}

REGLAS:
1. SOLO usa exercise_id de la lista segura adjunta. PROHIBIDO inventar IDs.
2. Cada sesión (35-50 min): warmup (1-2 ejercicios), main_workout (6-10 ejercicios alternados HIFIT, ~15 reps o tiempo en segundos), cooldown (1 ejercicio FNP).
3. Usa \`reps_or_seconds\` corto (ej. '15 reps' o '40s') y \`focus_title\` conciso (máximo 45 caracteres).
4. ${weekPeriodization}
5. ${progressionRule}

CATÁLOGO SEGURO (${safeExercises.length} ejercicios):
${catalogJson}`;
    };

    type GeneratedSession = {
      week_number: number;
      day_number: number;
      focus_title: string;
      is_conditioning_phase: boolean;
      warmup: Array<{
        exercise_id: string;
        sets: number;
        reps_or_seconds: string;
        rest_seconds?: number;
      }>;
      main_workout: Array<{
        exercise_id: string;
        sets: number;
        reps_or_seconds: string;
        rest_seconds?: number;
      }>;
      cooldown: Array<{
        exercise_id: string;
        sets: number;
        reps_or_seconds: string;
        rest_seconds?: number;
      }>;
    };

    const weeklyResults = await Promise.all(
      [1, 2, 3, 4].map(async (weekNumber) => {
        const res = await ai.models.generateContent({
          model: "gemini-2.5-flash",
          contents: buildWeekPrompt(weekNumber),
          config: {
            thinkingConfig: { thinkingBudget: 0 },
            temperature: 0.3,
            maxOutputTokens: 8192,
            responseMimeType: "application/json",
            responseSchema: sessionResponseSchema,
          },
        });
        const weekParsed = JSON.parse(res.text || "{}") as {
          sessions?: GeneratedSession[];
        };
        return (weekParsed.sessions ?? []).map((s) => ({
          ...s,
          week_number: weekNumber,
        }));
      })
    );

    const parsed: { sessions: GeneratedSession[] } = {
      sessions: weeklyResults.flat(),
    };

    const mapSafeItem = (
      rawItem: {
        exercise_id: string;
        sets: number;
        reps_or_seconds: string;
        rest_seconds?: number;
      },
      fallbackPool: ExerciseRow[]
    ): SessionExerciseItem | null => {
      const ex = safeMap.get(rawItem.exercise_id) ?? fallbackPool[0];
      if (!ex) return null;
      return {
        exercise_id: ex.id,
        name: ex.name,
        muscle_group: ex.muscle_group,
        hifit_technique: ex.hifit_technique,
        sets: Math.max(1, rawItem.sets || 1),
        reps_or_seconds: rawItem.reps_or_seconds || "15 reps",
        rest_seconds: rawItem.rest_seconds ?? 30,
      };
    };

    const normalizedSessions: TrainingCycleSessionPlan[] = [];

    for (let week = 1 as 1 | 2 | 3 | 4; week <= 4; week = (week + 1) as 1 | 2 | 3 | 4) {
      for (let day = 1 as 1 | 2 | 3 | 4; day <= 4; day = (day + 1) as 1 | 2 | 3 | 4) {
        const found = (parsed.sessions ?? []).find(
          (s) => s.week_number === week && s.day_number === day
        );

        const isConditioning = cycleNumber === 1 && week <= 2;

        const warmupItems = (found?.warmup ?? [])
          .map((i) => mapSafeItem(i, warmups.length ? warmups : mainPool))
          .filter((i): i is SessionExerciseItem => Boolean(i));

        if (warmupItems.length === 0 && warmups[0]) {
          warmupItems.push({
            exercise_id: warmups[0].id,
            name: warmups[0].name,
            muscle_group: warmups[0].muscle_group,
            hifit_technique: warmups[0].hifit_technique,
            sets: 2,
            reps_or_seconds: "15 reps",
            rest_seconds: 20,
          });
        }

        const mainItems = (found?.main_workout ?? [])
          .map((i) => mapSafeItem(i, mainPool))
          .filter((i): i is SessionExerciseItem => Boolean(i));

        if (mainItems.length === 0) {
          mainPool.slice(0, 6).forEach((ex) => {
            mainItems.push({
              exercise_id: ex.id,
              name: ex.name,
              muscle_group: ex.muscle_group,
              hifit_technique: ex.hifit_technique,
              sets: 1,
              reps_or_seconds: "15 reps",
              rest_seconds: 30,
            });
          });
        }

        const cooldownItems = (found?.cooldown ?? [])
          .map((i) => mapSafeItem(i, cooldowns.length ? cooldowns : mainPool))
          .filter((i): i is SessionExerciseItem => Boolean(i));

        if (cooldownItems.length === 0 && cooldowns[0]) {
          cooldownItems.push({
            exercise_id: cooldowns[0].id,
            name: cooldowns[0].name,
            muscle_group: cooldowns[0].muscle_group,
            hifit_technique: cooldowns[0].hifit_technique,
            sets: 1,
            reps_or_seconds: "35s FNP",
            rest_seconds: 15,
          });
        }

        normalizedSessions.push({
          week_number: week,
          day_number: day,
          focus_title:
            found?.focus_title ||
            (isConditioning
              ? `Acondicionamiento Full Body — Día ${day}`
              : `División Muscular HIFIT — Día ${day}`),
          is_conditioning_phase: isConditioning,
          payload: {
            warmup: warmupItems,
            main_workout: mainItems,
            cooldown: cooldownItems,
          },
        });
      }
    }

    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(startDate.getDate() + 28);

    const { data: cycle, error: cycleErr } = await admin
      .from("training_cycles")
      .insert({
        user_id: user.id,
        subscription_id: sub?.id ?? null,
        cycle_number: cycleNumber,
        start_date: startDate.toISOString().slice(0, 10),
        end_date: endDate.toISOString().slice(0, 10),
        sessions_plan: normalizedSessions,
      })
      .select("id")
      .single();

    if (cycleErr || !cycle) {
      return NextResponse.json(
        { error: cycleErr?.message || "No se pudo guardar el ciclo." },
        { status: 500 }
      );
    }

    // Pre-crear las 16 filas de workout_logs (Hoja de Control)
    const logRows = normalizedSessions.map((s) => ({
      cycle_id: cycle.id,
      user_id: user.id,
      week_number: s.week_number,
      day_number: s.day_number,
      session_payload: s.payload,
      completed_exercises: 0,
      total_exercises:
        s.payload.warmup.length +
        s.payload.main_workout.length +
        s.payload.cooldown.length,
      weights_or_progression_notes: {},
      completed_at: null,
    }));

    const { error: logsInsertErr } = await admin
      .from("workout_logs")
      .insert(logRows);

    if (logsInsertErr) {
      return NextResponse.json(
        { error: `Ciclo creado, pero falló el registro de sesiones: ${logsInsertErr.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({
      cycleId: cycle.id,
      cycleNumber,
      sessionsCount: normalizedSessions.length,
    });
  } catch (err) {
    console.error("Error in POST /api/training/generate:", err);
    const detail = err instanceof Error ? err.message : String(err);
    return NextResponse.json(
      { error: `Error generando el ciclo de entrenamiento: ${detail}` },
      { status: 500 }
    );
  }
}