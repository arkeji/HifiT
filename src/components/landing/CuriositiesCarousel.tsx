"use client";

import React, { useState } from "react";
import { ChevronLeft, ChevronRight, BrainCircuit } from "lucide-react";

interface CuriosityItem {
  category: string;
  metric: string;
  title: string;
  fact: string;
  source: string;
}

const CURIOSITIES: CuriosityItem[] = [
  {
    category: "Biomecánica Muscular",
    metric: "> 4 kN",
    title: "El músculo más fuerte mide solo 5 cm",
    fact: "El músculo más fuerte del cuerpo humano es el masetero: pese a medir apenas 5 cm, puede desarrollar una fuerza superior a 4 kilonewtons.",
    source: "HIFIT: Sistema de Entrenamiento Integral • Cap. Sistema Muscular",
  },
  {
    category: "Cadenas Musculares",
    metric: "+200 músculos",
    title: "Caminar es una orquesta neuromuscular",
    fact: "Cuando caminamos, activamos al mismo tiempo más de 200 músculos diferentes trabajando de forma coordinada en cadenas cinéticas cerradas.",
    source: "HIFIT: Sistema de Entrenamiento Integral • Cap. Cadenas Musculares",
  },
  {
    category: "Neurofisiología",
    metric: "11 sentidos",
    title: "Poseemos 11 sentidos, no solo 5",
    fact: "Además de los 5 sentidos de exterocepción, contamos con 6 sentidos de interocepción, incluyendo la propiocepción, equilibriocepción, termocepción, nocicepción, magnetocepción e interocepción visceral.",
    source: "HIFIT: Sistema de Entrenamiento Integral • Cap. Propiocepción",
  },
  {
    category: "Metabolismo y EPOC",
    metric: "3× Grasa / 72h",
    title: "El efecto térmico residual (EPOC)",
    fact: "El entrenamiento de intervalos de alta intensidad (HIIT) quema hasta el triple de grasa corporal que el cardio clásico y prolonga el consumo de oxígeno post-ejercicio (EPOC) hasta por 72 horas.",
    source: "HIFIT: Sistema de Entrenamiento Integral • Cap. EPOC & Estudios Base",
  },
  {
    category: "Adaptación Neural",
    metric: "60% Neural",
    title: "La fuerza nace en el sistema nervioso",
    fact: "Durante los dos primeros meses de entrenamiento de fuerza, el 60% de las ganancias proviene de adaptaciones neurales (reclutamiento y sincronización de unidades motoras) y el 40% de hipertrofia.",
    source: "Goldspink (1992) citado en HIFIT • Estudios Base",
  },
];

export function CuriositiesCarousel() {
  const [index, setIndex] = useState(0);

  const prev = () =>
    setIndex((current) => (current === 0 ? CURIOSITIES.length - 1 : current - 1));
  const next = () =>
    setIndex((current) => (current === CURIOSITIES.length - 1 ? 0 : current + 1));

  const item = CURIOSITIES[index];

  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-obsidian p-6 sm:p-10">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-hifit-blue/20 border border-hifit-royal/40 text-hifit-cyan">
            <BrainCircuit className="h-5 w-5" />
          </div>
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-hifit-cyan">
              ¿Sabías que...? • {item.category}
            </span>
            <p className="text-xs text-silver">
              Dato {index + 1} de {CURIOSITIES.length}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={prev}
            aria-label="Curiosidad anterior"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-carbon text-silver transition-colors hover:border-hifit-cyan hover:text-white cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Siguiente curiosidad"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-carbon text-silver transition-colors hover:border-hifit-cyan hover:text-white cursor-pointer"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-4">
          <div className="rounded-xl border border-hifit-crimson/30 bg-carbon px-6 py-8 text-center">
            <div className="font-display text-4xl font-bold italic text-white sm:text-5xl">
              {item.metric}
            </div>
            <div className="mt-2 font-mono text-xs uppercase tracking-wider text-hifit-rose">
              Evidencia Fisiológica
            </div>
          </div>
        </div>

        <div className="lg:col-span-8">
          <h3 className="font-display text-2xl font-bold italic uppercase tracking-wide text-white sm:text-3xl">
            {item.title}
          </h3>
          <p className="mt-3 text-base leading-relaxed text-silver sm:text-lg">
            {item.fact}
          </p>
          <p className="mt-4 font-mono text-xs text-hifit-cyan/90">
            Fuente: {item.source}
          </p>
        </div>
      </div>

      {/* Indicadores */}
      <div className="mt-8 flex items-center justify-center gap-2">
        {CURIOSITIES.map((c, idx) => (
          <button
            key={c.title}
            type="button"
            onClick={() => setIndex(idx)}
            aria-label={`Ver dato ${idx + 1}: ${c.title}`}
            className={`h-2 rounded-full transition-all cursor-pointer ${
              idx === index ? "w-8 bg-hifit-cyan" : "w-2 bg-white/20 hover:bg-white/40"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
