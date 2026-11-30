"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Video,
  Zap,
  Loader2,
  ClipboardCheck,
} from "lucide-react";
import type { SessionExerciseItem, WorkoutSessionPayload } from "@/types/database";
import { SmartHifitTimer } from "@/components/trainer/SmartHifitTimer";
import { authFetch } from "@/lib/supabase/client-auth";

interface SessionPlayerClientProps {
  logId: string;
  weekNumber: number;
  dayNumber: number;
  payload: WorkoutSessionPayload;
  videoMap: Record<string, string | null>;
  initialCompletedAt: string | null;
  initialCompletedExercises: number;
  initialNotes: { weight_used?: string; notes?: string };
}

interface FlattenedStep extends SessionExerciseItem {
  block: "Calentamiento" | "Bloque Principal" | "Vuelta a la Calma";
  uid: string;
}

export function SessionPlayerClient({
  logId,
  weekNumber,
  dayNumber,
  payload,
  videoMap,
  initialCompletedAt,
  initialCompletedExercises,
  initialNotes,
}: SessionPlayerClientProps) {
  const router = useRouter();

  const allSteps: FlattenedStep[] = useMemo(() => {
    const list: FlattenedStep[] = [];
    (payload.warmup ?? []).forEach((item, idx) =>
      list.push({ ...item, block: "Calentamiento", uid: `w-${idx}` })
    );
    (payload.main_workout ?? []).forEach((item, idx) =>
      list.push({ ...item, block: "Bloque Principal", uid: `m-${idx}` })
    );
    (payload.cooldown ?? []).forEach((item, idx) =>
      list.push({ ...item, block: "Vuelta a la Calma", uid: `c-${idx}` })
    );
    return list;
  }, [payload]);

  const [activeUid, setActiveUid] = useState<string>(allSteps[0]?.uid ?? "");
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [manualCount, setManualCount] = useState<number>(
    initialCompletedExercises || allSteps.length
  );
  const [weightUsed, setWeightUsed] = useState(initialNotes.weight_used ?? "");
  const [notes, setNotes] = useState(initialNotes.notes ?? "");
  const [saving, setSaving] = useState(false);
  const [savedOk, setSavedOk] = useState(Boolean(initialCompletedAt));

  const activeStep = allSteps.find((s) => s.uid === activeUid) ?? allSteps[0];
  const checkedCount = Object.values(checked).filter(Boolean).length;

  const toggleCheck = (uid: string) => {
    setChecked((prev) => {
      const next = { ...prev, [uid]: !prev[uid] };
      const count = Object.values(next).filter(Boolean).length;
      if (count > 0) setManualCount(count);
      return next;
    });
  };

  const handleSaveLog = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await authFetch("/api/training/logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          log_id: logId,
          completed_exercises: manualCount,
          total_exercises: allSteps.length,
          weight_used: weightUsed,
          notes,
        }),
      });
      if (res.ok) {
        setSavedOk(true);
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const activeVideoUrl = activeStep ? videoMap[activeStep.exercise_id] : null;
  const isPlaceholderVideo =
    !activeVideoUrl || activeVideoUrl.includes("videos.hifit.com/placeholder");

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/entrenador"
          className="inline-flex items-center gap-2 text-sm text-silver hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver al Entrenador
        </Link>

        <span className="rounded-full border border-hifit-cyan/40 bg-hifit-blue/15 px-3.5 py-1 font-mono text-xs font-bold uppercase text-sky-300">
          Semana {weekNumber} • Día {dayNumber} ({allSteps.length} bloques)
        </span>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Columna Izquierda: Reproductor + Temporizador */}
        <div className="space-y-6 lg:col-span-6">
          {activeStep && (
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-obsidian">
              <div className="aspect-video w-full bg-carbon flex flex-col items-center justify-center p-6 text-center relative">
                {isPlaceholderVideo ? (
                  <>
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-hifit-royal/40 bg-hifit-blue/20 text-hifit-cyan">
                      <Video className="h-7 w-7" />
                    </div>
                    <p className="mt-3 font-display text-lg font-bold italic uppercase text-white">
                      {activeStep.name}
                    </p>
                    <p className="mt-1 font-mono text-xs text-silver">
                      Video guía listo para vincular en /admin → Biblioteca de Ejercicios
                    </p>
                  </>
                ) : (
                  <video
                    key={activeVideoUrl}
                    src={activeVideoUrl}
                    controls
                    playsInline
                    className="h-full w-full object-cover"
                  />
                )}
              </div>

              <div className="p-5 border-t border-white/10">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs uppercase text-hifit-cyan">
                    {activeStep.block} • {activeStep.muscle_group}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded bg-hifit-crimson/20 border border-hifit-crimson/40 px-2 py-0.5 font-mono text-[11px] font-bold text-hifit-rose">
                    <Zap className="h-3 w-3" />
                    Técnica {activeStep.hifit_technique}
                  </span>
                </div>
                <h2 className="mt-2 font-display text-2xl font-bold italic uppercase text-white">
                  {activeStep.name}
                </h2>
                <p className="mt-1 font-mono text-sm text-white/90">
                  {activeStep.sets} serie(s) × {activeStep.reps_or_seconds}
                </p>
                {activeStep.notes && (
                  <p className="mt-2 text-xs text-silver">{activeStep.notes}</p>
                )}
              </div>
            </div>
          )}

          {activeStep && (
            <SmartHifitTimer
              technique={activeStep.hifit_technique}
              defaultRestSeconds={activeStep.rest_seconds}
            />
          )}
        </div>

        {/* Columna Derecha: Lista Secuencial + Registro de Cumplimiento */}
        <div className="space-y-6 lg:col-span-6">
          <div className="rounded-2xl border border-white/10 bg-obsidian p-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-display text-lg font-bold italic uppercase text-white">
                Secuencia de Sesión
              </h3>
              <span className="font-mono text-xs text-hifit-cyan">
                {checkedCount}/{allSteps.length} marcados
              </span>
            </div>

            <ul className="mt-4 max-h-[420px] space-y-2.5 overflow-y-auto pr-1">
              {allSteps.map((step) => {
                const isActive = step.uid === activeStep?.uid;
                const isChecked = Boolean(checked[step.uid]);

                return (
                  <li
                    key={step.uid}
                    className={`flex items-center justify-between gap-3 rounded-xl border p-3 transition-all ${
                      isActive
                        ? "border-hifit-cyan bg-hifit-blue/20"
                        : "border-white/10 bg-carbon hover:border-white/25"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setActiveUid(step.uid)}
                      className="flex-1 text-left cursor-pointer"
                    >
                      <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase text-hifit-cyan">
                        <span>{step.block}</span>
                        <span>•</span>
                        <span>{step.hifit_technique}</span>
                      </div>
                      <div className="mt-0.5 text-sm font-bold text-white">
                        {step.name}
                      </div>
                      <div className="text-xs text-silver">
                        {step.sets} × {step.reps_or_seconds}
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleCheck(step.uid)}
                      aria-label={`Marcar ${step.name}`}
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border cursor-pointer ${
                        isChecked
                          ? "border-emerald-500 bg-emerald-500/20 text-emerald-300"
                          : "border-white/15 bg-obsidian text-silver hover:text-white"
                      }`}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Registro Rápido en Hoja de Control */}
          <form
            onSubmit={handleSaveLog}
            className="rounded-2xl border border-hifit-royal/40 bg-obsidian p-5 space-y-4"
          >
            <div className="flex items-center gap-2">
              <ClipboardCheck className="h-5 w-5 text-hifit-cyan" />
              <h3 className="font-display text-lg font-bold italic uppercase text-white">
                Registro Rápido • Hoja de Control
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block font-mono text-[11px] uppercase text-silver">
                  Ejercicios completados (de {allSteps.length})
                </label>
                <input
                  type="number"
                  min={0}
                  max={allSteps.length}
                  value={manualCount}
                  onChange={(e) => setManualCount(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-xl border border-white/10 bg-carbon px-3.5 py-2.5 text-sm text-white focus:border-hifit-cyan focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-mono text-[11px] uppercase text-silver">
                  Peso / Variante utilizada
                </label>
                <input
                  type="text"
                  value={weightUsed}
                  onChange={(e) => setWeightUsed(e.target.value)}
                  placeholder="Ej. Mancuernas 15 lbs / Piernas 30 lbs"
                  className="mt-1.5 w-full rounded-xl border border-white/10 bg-carbon px-3.5 py-2.5 text-sm text-white focus:border-hifit-cyan focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase text-silver">
                Notas de progreso / fallo muscular
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ej. Completé 14 de 15 ejercicios; llegué al fallo en Raping..."
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-carbon px-3.5 py-2.5 text-sm text-white focus:border-hifit-cyan focus:outline-none"
              />
            </div>

            {savedOk && (
              <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/15 p-3 text-xs text-emerald-300">
                Sesión guardada en tu Hoja de Control.
              </div>
            )}

            <button
              type="submit"
              disabled={saving}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-hifit-blue px-5 py-3 text-sm font-bold uppercase text-white hover:bg-hifit-royal disabled:opacity-50 cursor-pointer"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Guardando...
                </>
              ) : (
                "Guardar en Hoja de Control"
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
