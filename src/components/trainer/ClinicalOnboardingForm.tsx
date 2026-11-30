"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldAlert, Sparkles, Loader2, CheckSquare } from "lucide-react";
import type { DifficultyLevel } from "@/types/database";
import { BRAND_NAME } from "@/lib/constants";
import { authFetch } from "@/lib/supabase/client-auth";

interface ClinicalOnboardingFormProps {
  initialProfile?: {
    level: DifficultyLevel;
    goal: string;
    available_equipment: string[];
    active_injuries: string[];
    medical_conditions: string[];
  } | null;
  mode?: "create" | "update";
  onSuccess?: () => void;
}

const EQUIPMENT_OPTIONS = [
  { id: "solo_peso_corporal", label: "Solo peso corporal" },
  { id: "mancuernas", label: "Mancuernas" },
  { id: "ligas", label: "Ligas / Bandas" },
  { id: "suspension", label: "Cuerdas en Suspensión" },
  { id: "bosu", label: "Bosu / Balance Board" },
  { id: "gimnasio_completo", label: "Gimnasio Completo" },
];

const INJURY_OPTIONS = [
  { id: "ninguna", label: "Ninguna lesión activa" },
  { id: "rodilla", label: "Rodilla" },
  { id: "lumbar", label: "Zona Lumbar" },
  { id: "hombro", label: "Hombro / Manguito Rotador" },
  { id: "tobillo", label: "Tobillo" },
];

const MEDICAL_OPTIONS = [
  { id: "ninguna", label: "Ninguna condición médica" },
  { id: "hipertension", label: "Hipertensión" },
  { id: "diabetes", label: "Diabetes Tipo 2" },
  { id: "embarazo", label: "Embarazo" },
  { id: "discapacidad_motora", label: "Discapacidad Motora / Movilidad Reducida" },
];

export function ClinicalOnboardingForm({
  initialProfile,
  mode = "create",
  onSuccess,
}: ClinicalOnboardingFormProps) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [level, setLevel] = useState<DifficultyLevel>(
    initialProfile?.level ?? "principiante"
  );
  const [goal, setGoal] = useState<string>(
    initialProfile?.goal ?? "acondicionamiento_integral"
  );
  const [equipment, setEquipment] = useState<string[]>(
    initialProfile?.available_equipment?.length
      ? initialProfile.available_equipment
      : ["solo_peso_corporal"]
  );
  const [injuries, setInjuries] = useState<string[]>(
    initialProfile?.active_injuries?.length
      ? initialProfile.active_injuries
      : ["ninguna"]
  );
  const [conditions, setConditions] = useState<string[]>(
    initialProfile?.medical_conditions?.length
      ? initialProfile.medical_conditions
      : ["ninguna"]
  );
  const [disclaimerAccepted, setDisclaimerAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleMulti = (
    list: string[],
    setList: (next: string[]) => void,
    value: string
  ) => {
    if (value === "ninguna") {
      setList(["ninguna"]);
      return;
    }
    const withoutNone = list.filter((i) => i !== "ninguna");
    if (withoutNone.includes(value)) {
      const next = withoutNone.filter((i) => i !== value);
      setList(next.length === 0 ? ["ninguna"] : next);
    } else {
      setList([...withoutNone, value]);
    }
  };

  const toggleEquipment = (value: string) => {
    if (equipment.includes(value)) {
      const next = equipment.filter((i) => i !== value);
      setEquipment(next.length === 0 ? ["solo_peso_corporal"] : next);
    } else {
      setEquipment([...equipment, value]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!disclaimerAccepted) {
      setError("Debes aceptar el aviso médico obligatorio para continuar.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const profileRes = await authFetch("/api/training/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          level,
          goal,
          available_equipment: equipment,
          active_injuries: injuries,
          medical_conditions: conditions,
        }),
      });

      if (!profileRes.ok) {
        const d = await profileRes.json();
        throw new Error(d.error || "Error guardando perfil clínico");
      }

      const genRes = await authFetch("/api/training/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          injuriesChanged: mode === "update",
        }),
      });

      if (!genRes.ok) {
        const g = await genRes.json();
        throw new Error(g.error || "Error generando el ciclo de entrenamiento");
      }

      if (onSuccess) {
        onSuccess();
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error inesperado");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-hifit-royal/40 bg-obsidian p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-hifit-cyan">
            Anamnesis Clínica {BRAND_NAME} • Paso {step} de 3
          </span>
          <h2 className="mt-1 font-display text-2xl font-bold italic uppercase text-white">
            {mode === "update"
              ? "Actualizar Estado Físico / Lesiones"
              : "Configuración Biomecánica Inicial"}
          </h2>
        </div>

        <div className="flex gap-1.5">
          {[1, 2, 3].map((n) => (
            <span
              key={n}
              className={`h-2 w-8 rounded-full ${
                n <= step ? "bg-hifit-cyan" : "bg-white/15"
              }`}
            />
          ))}
        </div>
      </div>

      {step === 1 && (
        <div className="mt-6 space-y-6">
          <div>
            <label className="block font-mono text-xs uppercase text-silver">
              Nivel de Entrenamiento Actual
            </label>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {(["principiante", "intermedio", "avanzado"] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLevel(lvl)}
                  className={`rounded-xl border p-4 text-left capitalize transition-all cursor-pointer ${
                    level === lvl
                      ? "border-hifit-cyan bg-hifit-blue/20 text-white"
                      : "border-white/10 bg-carbon text-silver hover:border-white/25"
                  }`}
                >
                  <div className="font-display text-lg font-bold uppercase">
                    {lvl}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block font-mono text-xs uppercase text-silver">
              Objetivo Principal (4 días/semana • 35–50 min)
            </label>
            <select
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              className="mt-2 w-full rounded-xl border border-white/10 bg-carbon px-4 py-3 text-sm text-white focus:border-hifit-cyan focus:outline-none"
            >
              <option value="acondicionamiento_integral">
                Acondicionamiento Integral y Estética Funcional
              </option>
              <option value="perdida_grasa_epoc">
                Pérdida de Grasa y Activación EPOC (HIIT)
              </option>
              <option value="hipertrofia_fuerza">
                Hipertrofia Muscular y Ruptura de Estancamiento
              </option>
              <option value="rehabilitacion_movilidad">
                Rehabilitación, Propiocepción y Movilidad Segura
              </option>
            </select>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="rounded-xl bg-hifit-blue px-6 py-3 text-sm font-bold uppercase text-white hover:bg-hifit-royal cursor-pointer"
            >
              Siguiente: Equipamiento
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="mt-6 space-y-6">
          <div>
            <label className="block font-mono text-xs uppercase text-silver">
              Equipamiento Disponible
            </label>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {EQUIPMENT_OPTIONS.map((opt) => {
                const active = equipment.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => toggleEquipment(opt.id)}
                    className={`flex items-center gap-3 rounded-xl border p-3.5 text-left text-sm font-medium transition-all cursor-pointer ${
                      active
                        ? "border-hifit-cyan bg-hifit-blue/20 text-white"
                        : "border-white/10 bg-carbon text-silver hover:border-white/25"
                    }`}
                  >
                    <CheckSquare
                      className={`h-4 w-4 ${
                        active ? "text-hifit-cyan" : "text-silver/40"
                      }`}
                    />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex justify-between">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="rounded-xl border border-white/15 px-5 py-3 text-sm font-semibold text-silver hover:text-white cursor-pointer"
            >
              Atrás
            </button>
            <button
              type="button"
              onClick={() => setStep(3)}
              className="rounded-xl bg-hifit-blue px-6 py-3 text-sm font-bold uppercase text-white hover:bg-hifit-royal cursor-pointer"
            >
              Siguiente: Lesiones y Salud
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="mt-6 space-y-6">
          <div>
            <label className="block font-mono text-xs uppercase text-silver">
              Lesiones Activas (para exclusión biomecánica estricta)
            </label>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {INJURY_OPTIONS.map((opt) => {
                const active = injuries.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => toggleMulti(injuries, setInjuries, opt.id)}
                    className={`rounded-lg border px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer ${
                      active
                        ? opt.id === "ninguna"
                          ? "border-hifit-cyan bg-hifit-blue/20 text-white"
                          : "border-hifit-crimson bg-hifit-crimson/20 text-hifit-rose"
                        : "border-white/10 bg-carbon text-silver"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block font-mono text-xs uppercase text-silver">
              Condiciones Médicas
            </label>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {MEDICAL_OPTIONS.map((opt) => {
                const active = conditions.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => toggleMulti(conditions, setConditions, opt.id)}
                    className={`rounded-lg border px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer ${
                      active
                        ? opt.id === "ninguna"
                          ? "border-hifit-cyan bg-hifit-blue/20 text-white"
                          : "border-hifit-crimson bg-hifit-crimson/20 text-hifit-rose"
                        : "border-white/10 bg-carbon text-silver"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Aviso médico obligatorio */}
          <div className="rounded-xl border border-hifit-crimson/40 bg-hifit-crimson/10 p-4">
            <div className="flex items-start gap-3">
              <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-hifit-rose" />
              <div className="text-xs leading-relaxed text-silver">
                <strong className="text-white uppercase">Aviso Médico Obligatorio:</strong>{" "}
                El sistema {BRAND_NAME} adapta los ejercicios según tu anamnesis, pero
                no sustituye una evaluación médica presencial. Si presentas dolor agudo
                o condición cardiovascular, consulta a tu médico antes de iniciar.
              </div>
            </div>

            <label className="mt-3 flex items-center gap-2.5 text-xs font-semibold text-white cursor-pointer">
              <input
                type="checkbox"
                checked={disclaimerAccepted}
                onChange={(e) => setDisclaimerAccepted(e.target.checked)}
              />
              Acepto el aviso médico y confirmo que la información declarada es verídica.
            </label>
          </div>

          {error && (
            <div className="rounded-xl border border-hifit-crimson/50 bg-hifit-crimson/15 p-3 text-xs text-hifit-rose">
              {error}
            </div>
          )}

          <div className="flex justify-between">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="rounded-xl border border-white/15 px-5 py-3 text-sm font-semibold text-silver hover:text-white cursor-pointer"
            >
              Atrás
            </button>
            <button
              type="submit"
              disabled={loading || !disclaimerAccepted}
              className="inline-flex items-center gap-2 rounded-xl bg-hifit-blue px-6 py-3 text-sm font-bold uppercase text-white shadow-lg shadow-hifit-blue/30 hover:bg-hifit-royal disabled:opacity-50 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Generando Ciclo con IA...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  {mode === "update"
                    ? "Adaptar Rutina Ahora"
                    : "Generar Ciclo de 4 Semanas"}
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </form>
  );
}
