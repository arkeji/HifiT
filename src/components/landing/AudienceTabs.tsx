"use client";

import React, { useState } from "react";
import { Flame, Clock, HeartPulse, CheckCircle2, ShieldAlert } from "lucide-react";
import { BRAND_NAME } from "@/lib/constants";

interface AudienceProfile {
  id: string;
  label: string;
  badge: string;
  title: string;
  summary: string;
  highlights: string[];
  protocolNote: string;
  accent: "blue" | "cyan" | "crimson";
}

const AUDIENCE_PROFILES: AudienceProfile[] = [
  {
    id: "avanzados",
    label: "Atletas y Avanzados",
    badge: "ROMPE EL ESTANCAMIENTO",
    title: "Potencia, sobrecarga controlada y confusión muscular real",
    summary:
      "Si llevas años entrenando y tus resultados se detuvieron, HIFIT elimina la adaptación neuronal y muscular mediante rotaciones semanales de división y 7 técnicas de alta intensidad.",
    highlights: [
      "Combinación de fases excéntricas lentas (7–8s) con contracciones explosivas (Sempli & Steel).",
      "Series intercaladas para mantener la FC elevada y activar el efecto EPOC hasta por 72 horas.",
      "Retos unipodales avanzados y superficies inestables para reclutar estabilizadores profundos.",
      "Registro comparativo en Hoja de Control cada 5 semanas para superar marcas previas.",
    ],
    protocolNote:
      "Ciclos de 4 semanas con división muscular dinámica: Pecho/Hombros, Core, Piernas/Tríceps, Espalda/Bíceps y rotación semanal.",
    accent: "crimson",
  },
  {
    id: "principiantes",
    label: "Principiantes y Sin Tiempo",
    badge: "FITNESS EJECUTIVO • 35–50 MIN",
    title: "Acondicionamiento inteligente y transición progresiva sin máquinas",
    summary:
      "Ideal para quienes no pueden dedicar horas al gimnasio. Entrena 4 días a la semana desde casa, al aire libre o en sala funcional con resultados visibles en corto plazo.",
    highlights: [
      "Semanas 1–2 del Mes 1 en circuito Full Body con cargas bajas para adaptación neuromuscular.",
      "Semanas 3–4 transición progresiva a división por grupos musculares.",
      "Regla HIFIT de carga: piernas trabajan con el doble de peso que el tren superior.",
      "Adaptación gradual de posturas unipodales antes de introducir inestabilidad o pliometría.",
    ],
    protocolNote:
      "Las primeras 2 semanas generan adaptaciones coordinativas y neuronales clave antes de incrementar volumen o intensidad.",
    accent: "blue",
  },
  {
    id: "especiales",
    label: "Condiciones Especiales y Rehab",
    badge: "BIOMECÁNICA CLÍNICA SEGURA",
    title: "Adaptación precisa para embarazo, adulto mayor y patologías",
    summary:
      "HIFIT nació también de la rehabilitación clínica. El sistema filtra automáticamente contraindicaciones y sustituye ejercicios de alto impacto por variantes seguras de cadena cerrada.",
    highlights: [
      "Embarazo y adulto mayor: prioridad en estabilidad, control postural y propiocepción asistida.",
      "Hipertensión y diabetes tipo 2: dosificación de intervalos HIIT controlados y mejora de sensibilidad a la insulina.",
      "Lesiones de rodilla, lumbar o manguito rotador: exclusión automática de saltos pliométricos y sobrecargas axiales.",
      "Progresión por cadena de ejercicios (progression_order) respetando rangos articulares libres de dolor.",
    ],
    protocolNote:
      "Cada perfil clínico registra lesiones activas y condiciones médicas para filtrar el catálogo cerrado de ejercicios.",
    accent: "cyan",
  },
];

export function AudienceTabs() {
  const [activeId, setActiveId] = useState<string>("avanzados");
  const active =
    AUDIENCE_PROFILES.find((item) => item.id === activeId) ?? AUDIENCE_PROFILES[0];

  const badgeStyle =
    active.accent === "crimson"
      ? "border-hifit-crimson/40 bg-hifit-crimson/15 text-hifit-rose"
      : active.accent === "cyan"
      ? "border-hifit-cyan/40 bg-hifit-cyan/15 text-sky-300"
      : "border-hifit-royal/40 bg-hifit-blue/20 text-blue-300";

  return (
    <div className="mt-10">
      {/* Selector de pestañas */}
      <div
        role="tablist"
        aria-label={`Perfiles de entrenamiento ${BRAND_NAME}`}
        className="grid grid-cols-1 gap-3 sm:grid-cols-3"
      >
        {AUDIENCE_PROFILES.map((profile) => {
          const isSelected = profile.id === activeId;
          const Icon =
            profile.id === "avanzados"
              ? Flame
              : profile.id === "principiantes"
              ? Clock
              : HeartPulse;

          return (
            <button
              key={profile.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveId(profile.id)}
              className={`flex items-center justify-center gap-2.5 rounded-xl border px-5 py-4 text-left text-sm font-semibold transition-all cursor-pointer ${
                isSelected
                  ? "border-hifit-cyan bg-hifit-blue/20 text-white shadow-lg shadow-hifit-blue/20"
                  : "border-white/10 bg-obsidian text-silver hover:border-white/25 hover:text-white"
              }`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 ${
                  isSelected ? "text-hifit-cyan" : "text-silver"
                }`}
              />
              <span>{profile.label}</span>
            </button>
          );
        })}
      </div>

      {/* Panel de contenido */}
      <div
        role="tabpanel"
        className="mt-6 rounded-2xl border border-white/10 bg-obsidian p-6 sm:p-8 lg:p-10"
      >
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <span
              className={`inline-flex items-center rounded-full border px-3 py-1 font-mono text-[11px] font-semibold tracking-wider uppercase ${badgeStyle}`}
            >
              {active.badge}
            </span>
            <h3 className="mt-4 font-display text-2xl font-bold italic uppercase tracking-wide text-white sm:text-3xl">
              {active.title}
            </h3>
            <p className="mt-3 text-base leading-relaxed text-silver">
              {active.summary}
            </p>

            <ul className="mt-6 space-y-3">
              {active.highlights.map((point) => (
                <li key={point} className="flex items-start gap-3 text-sm text-white/90">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-hifit-cyan" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-xl border border-hifit-blue/30 bg-carbon/80 p-6">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-hifit-cyan">
                <ShieldAlert className="h-4 w-4" />
                Protocolo Metodológico {BRAND_NAME}
              </div>
              <p className="mt-3 text-sm leading-relaxed text-silver">
                {active.protocolNote}
              </p>
              <div className="mt-5 grid grid-cols-2 gap-3 border-t border-white/10 pt-4 text-center">
                <div className="rounded-lg bg-obsidian p-3">
                  <div className="font-display text-xl font-bold text-white">4 DÍAS</div>
                  <div className="text-[11px] text-silver uppercase">Por Semana</div>
                </div>
                <div className="rounded-lg bg-obsidian p-3">
                  <div className="font-display text-xl font-bold text-hifit-cyan">
                    35–50 MIN
                  </div>
                  <div className="text-[11px] text-silver uppercase">Por Sesión</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
