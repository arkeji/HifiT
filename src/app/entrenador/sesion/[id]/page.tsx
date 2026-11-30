import React, { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { SessionPlayerClient } from "@/components/trainer/SessionPlayerClient";
import { ClientTrainerGate } from "@/components/trainer/ClientTrainerGate";
import type { WorkoutSessionPayload } from "@/types/database";

async function SessionContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return <ClientTrainerGate mode="session" sessionId={id} />;
  }

  const admin = createAdminClient();
  const [{ data: profile }, { data: activeSub }] = await Promise.all([
    admin.from("profiles").select("role").eq("id", user.id).maybeSingle(),
    admin
      .from("subscriptions")
      .select("status")
      .eq("user_id", user.id)
      .eq("status", "active")
      .limit(1)
      .maybeSingle(),
  ]);

  if (profile?.role !== "admin" && activeSub?.status !== "active") {
    redirect("/entrenador");
  }

  const { data: log } = await supabase
    .from("workout_logs")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!log) {
    notFound();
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
      ? await supabase
          .from("exercises")
          .select("id, video_url")
          .in("id", exerciseIds)
      : { data: [] };

  const videoMap: Record<string, string | null> = {};
  for (const ex of exercises ?? []) {
    videoMap[ex.id] = ex.video_url;
  }

  const notesObj =
    (log.weights_or_progression_notes as {
      weight_used?: string;
      notes?: string;
    }) ?? {};

  return (
    <SessionPlayerClient
      logId={log.id}
      weekNumber={log.week_number}
      dayNumber={log.day_number}
      payload={payload}
      videoMap={videoMap}
      initialCompletedAt={log.completed_at}
      initialCompletedExercises={log.completed_exercises}
      initialNotes={notesObj}
    />
  );
}

export default function SessionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-carbon text-white">
      <Navbar />
      <main className="flex-1 py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Suspense
            fallback={
              <div className="h-96 animate-pulse rounded-2xl border border-white/10 bg-obsidian" />
            }
          >
            <SessionContent params={params} />
          </Suspense>
        </div>
      </main>
      <Footer />
    </div>
  );
}
