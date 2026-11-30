"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Play,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Loader2,
} from "lucide-react";
import type { Database, TrainingCycleSessionPlan } from "@/types/database";
import { ClinicalOnboardingForm } from "@/components/trainer/ClinicalOnboardingForm";
import { BRAND_NAME } from "@/lib/constants";
import { authFetch } from "@/lib/supabase/client-auth";

type ClinicalRow = Database["public"]["Tables"]["user_clinical_profiles"]["Row"];
type CycleRow = Database["public"]["Tables"]["training_cycles"]["Row"];
type WorkoutLogRow = Database["public"]["Tables"]["workout_logs"]["Row"];

interface TrainerDashboardClientProps {
  clinicalProfile: ClinicalRow | null;
  activeCycle: CycleRow | null;
  workoutLogs: WorkoutLogRow[];
  cycleNumber: number;
}

export function TrainerDashboardClient({
  clinicalProfile,
  activeCycle,
  workoutLogs,
  cycleNumber,
}: TrainerDashboardClientProps) {
  const router = useRouter();
  const [editingClinical, setEditingClinical] = useState(false);
  const [selectedWeek, setSelectedWeek] = useState<1 | 2 | 3 | 4>(1);
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  if (!clinicalProfile || editingClinical) {
    return (
      <div className="space-y-4">
        {editingClinical && (
          <button
            type="button"
            onClick={() => setEditingClinical(false)}
            className="text-sm font-medium text-silver hover:text-white cursor-pointer"
          >
            ← Volver a mi rutina actual
          </button>
        )}
        <ClinicalOnboardingForm
          initialProfile={clinicalProfile}
          mode={clinicalProfile ? "update" : "create"}
          onSuccess={() => setEditingClinical(false)}
        />
      </div>
    );
  }

  const handleGenerateCycle = async () => {
    setGenerating(true);
    setGenError(null);
    try {
      const res = await authFetch("/api/training/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ injuriesChanged: false }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error generando ciclo");
      router.refresh();
    } catch (err) {
      setGenError(err instanceof Error ? err.message : "Error inesperado");
    } finally {
      setGenerating(false);
    }
  };

  if (!activeCycle) {
    return (
      <div className="rounded-2xl border border-hifit-royal/40 bg-obsidian p-8 text-center">
        <Sparkles className="mx-auto h-10 w-10 text-hifit-cyan" />
        <h2 className="mt-4 font-display text-2xl font-bold italic uppercase text-white">
          Tu perfil clínico está listo
        </h2>
        <p className="mt-2 max-w-lg mx-auto text-sm text-silver">
          Genera ahora tu ciclo de 4 semanas (16 sesiones) adaptado a tus
          objetivos, equipamiento y perfil clínico.
        </p>
        {genError && (
          <p className="mt-3 text-xs text-hifit-rose">{genError}</p>
        )}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            disabled={generating}
            onClick={handleGenerateCycle}
            className="inline-flex items-center gap-2 rounded-xl bg-hifit-blue px-6 py-3.5 text-sm font-bold uppercase text-white hover:bg-hifit-royal disabled:opacity-50 cursor-pointer"
          >
            {generating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Generando con Gemini IA...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Generar Ciclo {cycleNumber}
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setEditingClinical(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-5 py-3.5 text-sm font-semibold text-silver hover:text-white cursor-pointer"
          >
            <ShieldAlert className="h-4 w-4 text-hifit-rose" />
            Actualizar Estado Físico / Lesiones
          </button>
        </div>
      </div>
    );
  }

  const sessions = (activeCycle.sessions_plan ?? []) as TrainingCycleSessionPlan[];
  const weekSessions = sessions.filter((s) => s.week_number === selectedWeek);
  const completedCount = workoutLogs.filter((l) => Boolean(l.completed_at)).length;
  const adherencePct = Math.round((completedCount / 16) * 100);

  return (
    <div className="space-y-8">
      {/* Barra superior de acciones y estado */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-obsidian p-6 lg:flex-row lg:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-hifit-blue/20 border border-hifit-royal/50 px-3 py-1 font-mono text-[11px] font-bold uppercase text-sky-300">
              Ciclo #{activeCycle.cycle_number} • 4 Semanas
            </span>
            <span className="font-mono text-xs text-silver">
              {activeCycle.start_date} → {activeCycle.end_date}
            </span>
          </div>
          <h2 className="mt-2 font-display text-2xl font-bold italic uppercase text-white">
            Panel de Entrenamiento {BRAND_NAME}
          </h2>
          <p className="mt-1 text-xs text-silver">
            Cumplimiento del ciclo:{" "}
            <strong className="text-hifit-cyan">
              {completedCount}/16 sesiones ({adherencePct}%)
            </strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setEditingClinical(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-hifit-crimson/50 bg-hifit-crimson/15 px-4 py-2.5 text-xs font-bold uppercase text-white hover:bg-hifit-crimson/30 cursor-pointer"
          >
            <ShieldAlert className="h-4 w-4 text-hifit-rose" />
            Actualizar Estado Físico / Lesiones
          </button>

          <Link
            href="/entrenador/hoja-control"
            className="inline-flex items-center gap-2 rounded-xl border border-hifit-royal bg-hifit-blue/15 px-4 py-2.5 text-xs font-bold uppercase text-white hover:bg-hifit-blue"
          >
            <ClipboardList className="h-4 w-4 text-hifit-cyan" />
            Hoja de Control
          </Link>

          <button
            type="button"
            disabled={generating}
            onClick={handleGenerateCycle}
            className="inline-flex items-center gap-2 rounded-xl bg-hifit-blue px-4 py-2.5 text-xs font-bold uppercase text-white hover:bg-hifit-royal disabled:opacity-50 cursor-pointer"
          >
            {generating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            Nuevo Ciclo (Mes {activeCycle.cycle_number + 1})
          </button>
        </div>
      </div>

      {genError && (
        <div className="rounded-xl border border-hifit-crimson/50 bg-hifit-crimson/15 p-3 text-xs text-hifit-rose">
          {genError}
        </div>
      )}

      {/* Selector de Semanas 1-4 */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {([1, 2, 3, 4] as const).map((w) => {
          const isSelected = selectedWeek === w;
          const phaseLabel =
            activeCycle.cycle_number === 1 && w <= 2
              ? "Acondicionamiento Full Body"
              : "División Muscular";

          return (
            <button
              key={w}
              type="button"
              onClick={() => setSelectedWeek(w)}
              className={`rounded-xl border p-4 text-left transition-all cursor-pointer ${
                isSelected
                  ? "border-hifit-cyan bg-hifit-blue/20 text-white"
                  : "border-white/10 bg-obsidian text-silver hover:border-white/25"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-lg font-bold italic uppercase">
                  Semana {w}
                </span>
                <Calendar className="h-4 w-4 text-hifit-cyan" />
              </div>
              <div className="mt-1 font-mono text-[10px] uppercase text-hifit-cyan">
                {phaseLabel}
              </div>
            </button>
          );
        })}
      </div>

      {/* 4 Sesiones de la Semana Seleccionada */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {weekSessions.map((session) => {
          const log = workoutLogs.find(
            (l) =>
              l.week_number === session.week_number &&
              l.day_number === session.day_number
          );
          const isDone = Boolean(log?.completed_at);
          const totalEx =
            session.payload.warmup.length +
            session.payload.main_workout.length +
            session.payload.cooldown.length;

          return (
            <article
              key={`${session.week_number}-${session.day_number}`}
              className="flex flex-col justify-between rounded-2xl border border-white/10 bg-obsidian p-6 transition-all hover:border-hifit-royal/60"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs uppercase tracking-wider text-hifit-cyan">
                    Semana {session.week_number} • Día {session.day_number}
                  </span>
                  {isDone ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-emerald-300">
                      <CheckCircle2 className="h-3 w-3" />
                      Completada ({log?.completed_exercises}/{log?.total_exercises})
                    </span>
                  ) : (
                    <span className="rounded-full border border-white/15 px-2.5 py-0.5 font-mono text-[10px] uppercase text-silver">
                      Pendiente
                    </span>
                  )}
                </div>

                <h3 className="mt-3 font-display text-xl font-bold italic uppercase text-white">
                  {session.focus_title}
                </h3>

                <div className="mt-3 flex flex-wrap gap-2 text-xs text-silver">
                  <span className="inline-flex items-center gap-1 rounded bg-carbon px-2.5 py-1">
                    <Activity className="h-3.5 w-3.5 text-hifit-cyan" />
                    {totalEx} bloques (35–50 min)
                  </span>
                  {session.is_conditioning_phase && (
                    <span className="rounded bg-hifit-blue/15 px-2.5 py-1 font-mono text-[11px] text-sky-300">
                      Full Body Base
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-6 border-t border-white/10 pt-4">
                {log ? (
                  <Link
                    href={`/entrenador/sesion/${log.id}`}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-hifit-blue px-4 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-hifit-royal"
                  >
                    <Play className="h-4 w-4" />
                    {isDone ? "Revisar / Repetir Sesión" : "Iniciar Sesión Guiada"}
                  </Link>
                ) : (
                  <span className="text-xs text-silver">Sesión no indexada</span>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
