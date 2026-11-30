import React, { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { HojaControlView } from "@/components/trainer/HojaControlView";
import { ClientTrainerGate } from "@/components/trainer/ClientTrainerGate";
import { BRAND_NAME } from "@/lib/constants";

async function HojaControlContent() {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return <ClientTrainerGate mode="hoja-control" />;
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

  return (
    <HojaControlView
      cycles={cycles ?? []}
      currentCycle={currentCycle}
      logs={logs ?? []}
    />
  );
}

export default function HojaControlPage() {
  return (
    <div className="flex min-h-screen flex-col bg-carbon text-white">
      <Navbar />
      <main className="flex-1 py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <span className="font-mono text-xs uppercase tracking-widest text-hifit-cyan">
              Seguimiento Comparativo {BRAND_NAME}
            </span>
            <h1 className="mt-1 font-display text-3xl font-bold italic uppercase text-white sm:text-4xl">
              Hoja de Control Automática
            </h1>
          </div>

          <Suspense
            fallback={
              <div className="h-96 animate-pulse rounded-2xl border border-white/10 bg-obsidian" />
            }
          >
            <HojaControlContent />
          </Suspense>
        </div>
      </main>
      <Footer />
    </div>
  );
}
