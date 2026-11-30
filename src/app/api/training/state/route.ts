import { NextResponse } from "next/server";
import { connection } from "next/server";
import { getAuthenticatedUser } from "@/lib/supabase/auth-server";
import type { WorkoutSessionPayload } from "@/types/database";

/**
 * Devuelve el estado de entrenamiento del usuario autenticado (via Bearer o cookie)
 * para hidratar /entrenador, /entrenador/hoja-control y /entrenador/sesion/[id].
 */
export async function GET(request: Request) {
  await connection();
  const { user, admin } = await getAuthenticatedUser(request);

  if (!user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const sessionId = searchParams.get("sessionId");
  const mode = searchParams.get("mode");

  const [{ data: profile }, { data: activeSub }] = await Promise.all([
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
  if (!isAdmin && !activeSub) {
    return NextResponse.json({ error: "Sin suscripción activa" }, { status: 403 });
  }

  if (sessionId) {
    const { data: log } = await admin
      .from("workout_logs")
      .select("*")
      .eq("id", sessionId)
      .eq("user_id", user.id)
      .maybeSingle();

    if (!log) {
      return NextResponse.json({ error: "Sesión no encontrada" }, { status: 404 });
    }

    const payload = log.session_payload as WorkoutSessionPayload;
    const exerciseIds = Array.from(
      new Set([
        ...(payload.warmup ?? []).map((i) => i.exercise_id),
        ...(payload.main_workout ?? []).map((i) => i.exercise_id),
        ...(payload.cooldown ?? []).map((i) => i.exercise_id),
      ])
    );

    const { data: exercises } =
      exerciseIds.length > 0
        ? await admin
            .from("exercises")
            .select("id, video_url")
            .in("id", exerciseIds)
        : { data: [] };

    const videoMap: Record<string, string | null> = {};
    for (const ex of exercises ?? []) {
      videoMap[ex.id] = ex.video_url;
    }

    return NextResponse.json({ log, videoMap });
  }

  if (mode === "hoja-control") {
    const { data: cycles } = await admin
      .from("training_cycles")
      .select("*")
      .eq("user_id", user.id)
      .order("cycle_number", { ascending: false });

    const currentCycle = cycles?.[0] ?? null;
    const { data: logs } = currentCycle
      ? await admin
          .from("workout_logs")
          .select("*")
          .eq("cycle_id", currentCycle.id)
          .order("week_number", { ascending: true })
          .order("day_number", { ascending: true })
      : { data: [] };

    return NextResponse.json({
      cycles: cycles ?? [],
      currentCycle,
      logs: logs ?? [],
    });
  }

  const [{ data: clinicalProfile }, { data: activeCycle }] = await Promise.all([
    admin
      .from("user_clinical_profiles")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle(),
    admin
      .from("training_cycles")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  const { data: workoutLogs } = activeCycle
    ? await admin
        .from("workout_logs")
        .select("*")
        .eq("cycle_id", activeCycle.id)
        .order("week_number", { ascending: true })
        .order("day_number", { ascending: true })
    : { data: [] };

  return NextResponse.json({
    clinicalProfile,
    activeCycle,
    workoutLogs: workoutLogs ?? [],
    cycleNumber: activeSub?.cycle_number ?? 1,
  });
}
