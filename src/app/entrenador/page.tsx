import React, { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { Sparkles, CheckCircle2, Lock, ArrowRight } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { TrainerDashboardClient } from "@/components/trainer/TrainerDashboardClient";
import { BRAND_NAME } from "@/lib/constants";

async function EntrenadorGate() {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const benefits = [
    "Ciclos de 4 semanas (4 días/semana, 35–50 min) con periodización real HIFIT.",
    "Pre-filtrado clínico estricto según tus lesiones activas y condiciones médicas.",
    "Temporizador inteligente con tempos Bionic (8s/8s), Raping (10s) y 4 All (4s).",
    "Hoja de Control automática para medir adherencia y progresión mes a mes.",
  ];

  if (!user) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-hifit-royal/40 bg-obsidian p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-hifit-blue/20 border border-hifit-royal/40 text-hifit-cyan">
          <Lock className="h-6 w-6" />
        </div>
        <span className="mt-4 inline-block font-mono text-xs uppercase tracking-widest text-hifit-cyan">
          Acceso Exclusivo Miembros {BRAND_NAME}
        </span>
        <h1 className="mt-2 font-display text-3xl font-bold italic uppercase text-white">
          Entrenador Virtual {BRAND_NAME} con IA
        </h1>
        <p className="mt-3 text-sm text-silver">
          Inicia sesión o activa tu suscripción mensual en el catálogo para
          desbloquear tu plan biomecánico personalizado.
        </p>

        <ul className="mt-6 space-y-2.5 text-left text-sm text-white/90">
          {benefits.map((b) => (
            <li key={b} className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-hifit-cyan" />
              <span>{b}</span>
            </li>
          ))}
        </ul>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/login?redirect=/entrenador"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-hifit-blue px-6 py-3 text-sm font-bold uppercase text-white hover:bg-hifit-royal"
          >
            Iniciar Sesión
          </Link>
          <Link
            href="/catalogo"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-hifit-crimson bg-hifit-crimson/15 px-6 py-3 text-sm font-bold uppercase text-white hover:bg-hifit-crimson"
          >
            Suscribirme en Catálogo
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  // Verificar rol admin o suscripción activa (usando admin client como respaldo tras verificar getUser)
  const admin = createAdminClient();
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
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-hifit-crimson/40 bg-obsidian p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-hifit-crimson/20 border border-hifit-crimson/40 text-hifit-rose">
          <Sparkles className="h-6 w-6" />
        </div>
        <span className="mt-4 inline-block font-mono text-xs uppercase tracking-widest text-hifit-rose">
          Suscripción Requerida
        </span>
        <h1 className="mt-2 font-display text-3xl font-bold italic uppercase text-white">
          Activa tu Entrenador Virtual {BRAND_NAME}
        </h1>
        <p className="mt-3 text-sm text-silver">
          No detectamos una suscripción con estado activo en tu cuenta. Adquiere
          la membresía mensual en nuestro catálogo oficial para comenzar.
        </p>

        <ul className="mt-6 space-y-2.5 text-left text-sm text-white/90">
          {benefits.map((b) => (
            <li key={b} className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-hifit-cyan" />
              <span>{b}</span>
            </li>
          ))}
        </ul>

        <div className="mt-8">
          <Link
            href="/catalogo"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-hifit-blue px-7 py-3.5 text-sm font-bold uppercase text-white shadow-lg shadow-hifit-blue/30 hover:bg-hifit-royal"
          >
            Suscribirme en Catálogo ($29/mes)
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  const [{ data: clinicalProfile }, { data: activeCycle }] = await Promise.all([
    supabase
      .from("user_clinical_profiles")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle(),
    supabase
      .from("training_cycles")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  const { data: workoutLogs } = activeCycle
    ? await supabase
        .from("workout_logs")
        .select("*")
        .eq("cycle_id", activeCycle.id)
        .order("week_number", { ascending: true })
        .order("day_number", { ascending: true })
    : { data: [] };

  return (
    <TrainerDashboardClient
      clinicalProfile={clinicalProfile}
      activeCycle={activeCycle}
      workoutLogs={workoutLogs ?? []}
      cycleNumber={activeSub?.cycle_number ?? 1}
    />
  );
}

export default function EntrenadorPage() {
  return (
    <div className="flex min-h-screen flex-col bg-carbon text-white">
      <Navbar />
      <main className="flex-1 py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Suspense
            fallback={
              <div className="h-96 animate-pulse rounded-2xl border border-white/10 bg-obsidian" />
            }
          >
            <EntrenadorGate />
          </Suspense>
        </div>
      </main>
      <Footer />
    </div>
  );
}
