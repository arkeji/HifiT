"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Loader2, Lock, Sparkles, CheckCircle2, ArrowRight } from "lucide-react";
import { authFetch } from "@/lib/supabase/client-auth";
import { TrainerDashboardClient } from "@/components/trainer/TrainerDashboardClient";
import { HojaControlView } from "@/components/trainer/HojaControlView";
import { SessionPlayerClient } from "@/components/trainer/SessionPlayerClient";
import type { Database, WorkoutSessionPayload } from "@/types/database";
import { BRAND_NAME } from "@/lib/constants";

type ClinicalRow = Database["public"]["Tables"]["user_clinical_profiles"]["Row"];
type CycleRow = Database["public"]["Tables"]["training_cycles"]["Row"];
type WorkoutLogRow = Database["public"]["Tables"]["workout_logs"]["Row"];

interface ClientTrainerGateProps {
  mode: "dashboard" | "hoja-control" | "session";
  sessionId?: string;
}

const BENEFITS = [
  "Ciclos de 4 semanas (4 días/semana, 35–50 min) con periodización real HIFIT.",
  "Pre-filtrado clínico estricto según tus lesiones activas y condiciones médicas.",
  "Temporizador inteligente con tempos Bionic (8s/8s), Raping (10s) y 4 All (4s).",
  "Hoja de Control automática para medir adherencia y progresión mes a mes.",
];

export function ClientTrainerGate({ mode, sessionId }: ClientTrainerGateProps) {
  const [status, setStatus] = useState<
    "loading" | "unauthenticated" | "no_sub" | "ready"
  >("loading");
  const [dashboardData, setDashboardData] = useState<{
    clinicalProfile: ClinicalRow | null;
    activeCycle: CycleRow | null;
    workoutLogs: WorkoutLogRow[];
    cycleNumber: number;
  } | null>(null);
  const [hojaData, setHojaData] = useState<{
    cycles: CycleRow[];
    currentCycle: CycleRow | null;
    logs: WorkoutLogRow[];
  } | null>(null);
  const [sessionData, setSessionData] = useState<{
    log: WorkoutLogRow;
    videoMap: Record<string, string | null>;
  } | null>(null);

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      try {
        const accessRes = await authFetch("/api/auth/access", {
          cache: "no-store",
        });
        if (!accessRes.ok) {
          if (mounted) setStatus("unauthenticated");
          return;
        }
        const access = (await accessRes.json()) as {
          isAuthenticated: boolean;
          hasActiveSubscription: boolean;
        };

        if (!mounted) return;
        if (!access.isAuthenticated) {
          setStatus("unauthenticated");
          return;
        }
        if (!access.hasActiveSubscription) {
          setStatus("no_sub");
          return;
        }

        const query =
          mode === "session" && sessionId
            ? `?sessionId=${encodeURIComponent(sessionId)}`
            : mode === "hoja-control"
            ? "?mode=hoja-control"
            : "";

        const stateRes = await authFetch(`/api/training/state${query}`, {
          cache: "no-store",
        });
        if (!stateRes.ok) {
          if (mounted) setStatus("no_sub");
          return;
        }

        const payload = await stateRes.json();
        if (!mounted) return;

        if (mode === "session") {
          setSessionData(payload);
        } else if (mode === "hoja-control") {
          setHojaData(payload);
        } else {
          setDashboardData(payload);
        }
        setStatus("ready");
      } catch {
        if (mounted) setStatus("unauthenticated");
      }
    };

    void load();
    return () => {
      mounted = false;
    };
  }, [mode, sessionId]);

  if (status === "loading") {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-silver">
        <Loader2 className="h-8 w-8 animate-spin text-hifit-cyan" />
        <p className="mt-3 font-mono text-xs uppercase tracking-wider">
          Cargando Entrenador Virtual {BRAND_NAME}...
        </p>
      </div>
    );
  }

  if (status === "unauthenticated") {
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
          {BENEFITS.map((b) => (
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

  if (status === "no_sub") {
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
          {BENEFITS.map((b) => (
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

  if (mode === "hoja-control" && hojaData) {
    return (
      <HojaControlView
        cycles={hojaData.cycles}
        currentCycle={hojaData.currentCycle}
        logs={hojaData.logs}
      />
    );
  }

  if (mode === "session" && sessionData) {
    const notesObj =
      (sessionData.log.weights_or_progression_notes as {
        weight_used?: string;
        notes?: string;
      }) ?? {};
    return (
      <SessionPlayerClient
        logId={sessionData.log.id}
        weekNumber={sessionData.log.week_number}
        dayNumber={sessionData.log.day_number}
        payload={sessionData.log.session_payload as WorkoutSessionPayload}
        videoMap={sessionData.videoMap}
        initialCompletedAt={sessionData.log.completed_at}
        initialCompletedExercises={sessionData.log.completed_exercises}
        initialNotes={notesObj}
      />
    );
  }

  if (dashboardData) {
    return (
      <TrainerDashboardClient
        clinicalProfile={dashboardData.clinicalProfile}
        activeCycle={dashboardData.activeCycle}
        workoutLogs={dashboardData.workoutLogs}
        cycleNumber={dashboardData.cycleNumber}
      />
    );
  }

  return null;
}
