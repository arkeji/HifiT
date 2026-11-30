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

    const ai = new GoogleGenAI({ apiKey });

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

    const periodizationRule =
      cycleNumber === 1
        ? `cycle_number === 1 (MES INICIAL):
- Semanas 1 y 2 (8 sesiones): OBLIGATORIO formato Full Body de acondicionamiento priorizando ejercicios con is_conditioning = true.
- Semanas 3 y 4 (8 sesiones): Rutina dividida por grupos musculares (Día 1: Pectoral/Hombros, Día 2: Core, Día 3: Piernas/Tríceps, Día 4: Espalda/Bíceps).`
        : `cycle_number === ${cycleNumber} (MES SIGUIENTE):
- Las 4 semanas completas (16 sesiones) van divididas por grupos musculares siguiendo el esquema HIFIT.`;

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

    const prompt = `Eres el Entrenador Virtual oficial de HIFIT (Sistema de Entrenamiento Integral de Iván Hamilton).
Genera exactamente 16 sesiones (4 semanas × 4 días/semana) para un ciclo de 4 semanas.

PERFIL DEL USUARIO:
- Nivel: ${clinical.level}
- Objetivo: ${clinical.goal}
- cycle_number: ${cycleNumber}

REGLAS INQUEBRANTABLES:
1. SOLO puedes usar exercise_id que existan en la lista segura adjunta. PROHIBIDO inventar IDs o nombres.
2. Duración de sesión: 35–50 minutos. Cada sesión debe tener:
  - warmup: 1–2 ejercicios de calentamiento (~5 min).
  - main_workout: 6–12 ejercicios alternados por principios HIFIT (series intercaladas, ~15 reps estándar o tiempo en segundos para técnicas como Bionic/Raping/4 All).
  - cooldown: 1 ejercicio de flexibilidad FNP (~5 min).
3. ${periodizationRule}
4. ${progressionRule}

CATÁLOGO SEGURO FILTRADO (${safeExercises.length} ejercicios):
${JSON.stringify(exerciseCatalogForPrompt)}`;

    const exerciseItemSchema = {
      type: Type.OBJECT,
      properties: {
        exercise_id: { type: Type.STRING },
        sets: { type: Type.INTEGER },
        reps_or_seconds: { type: Type.STRING },
        rest_seconds: { type: Type.INTEGER },
        notes: { type: Type.STRING },
      },
      required: ["exercise_id", "sets", "reps_or_seconds"],
    };

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 0 },
        temperature: 0.4,
        maxOutputTokens: 8192,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            sessions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  week_number: { type: Type.INTEGER },
                  day_number: { type: Type.INTEGER },
                  focus_title: { type: Type