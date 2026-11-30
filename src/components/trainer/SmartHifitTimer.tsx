"use client";

import React, { useEffect, useRef, useState } from "react";
import { Play, Pause, RotateCcw, Volume2, VolumeX, Timer } from "lucide-react";
import type { HifitTechnique } from "@/types/database";

interface SmartHifitTimerProps {
  technique: HifitTechnique;
  defaultRestSeconds?: number;
}

const TECHNIQUE_PRESETS: Record<
  HifitTechnique,
  { label: string; seconds: number; hint: string }
> = {
  Bionic: {
    label: "Tempo Bionic (8s + 8s)",
    seconds: 16,
    hint: "8s concéntrica controlada + 8s excéntrica por repetición.",
  },
  Raping: {
    label: "Isometría Raping (10s)",
    seconds: 10,
    hint: "10s de pausa isométrica sin soltar el peso tras cada bloque.",
  },
  "4 All": {
    label: "Pausa 4 All (4s)",
    seconds: 4,
    hint: "4s de contracción máxima sostenida en cada repetición.",
  },
  Sempli: {
    label: "Ciclo Sempli (7s + 1s)",
    seconds: 8,
    hint: "7s excéntrica lenta acumulando energía + 1s concéntrica explosiva.",
  },
  Steel: {
    label: "Bloque Steel",
    seconds: 16,
    hint: "1 repetición lenta (8s/8s) + 4 repeticiones controladas.",
  },
  Relay: {
    label: "Relevo Relay",
    seconds: 15,
    hint: "Un miembro sostiene isometría mientras el opuesto ejecuta 5 reps.",
  },
  Altres: {
    label: "Alterno Altres",
    seconds: 20,
    hint: "Alterna 1:1 con carga y sin carga sin pausa.",
  },
  Standard: {
    label: "Descanso Corto (~120 lpm)",
    seconds: 25,
    hint: "Descanso breve para mantener pulsaciones sobre 120 lpm.",
  },
};

function playBeep() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = 880;
    gain.gain.value = 0.12;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.18);
  } catch {
    // Ignore audio context restrictions
  }
}

export function SmartHifitTimer({
  technique,
  defaultRestSeconds = 25,
}: SmartHifitTimerProps) {
  const preset = TECHNIQUE_PRESETS[technique] ?? TECHNIQUE_PRESETS.Standard;
  const [targetSeconds, setTargetSeconds] = useState(preset.seconds);
  const [remaining, setRemaining] = useState(preset.seconds);
  const [running, setRunning] = useState(false);
  const [muted, setMuted] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const nextSec = TECHNIQUE_PRESETS[technique]?.seconds ?? defaultRestSeconds;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRunning(false);
    setTargetSeconds(nextSec);
    setRemaining(nextSec);
  }, [technique, defaultRestSeconds]);

  useEffect(() => {
    if (!running) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }

    intervalRef.current = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          if (!muted) playBeep();
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running, muted]);

  const selectDuration = (sec: number) => {
    setRunning(false);
    setTargetSeconds(sec);
    setRemaining(sec);
  };

  const progress =
    targetSeconds > 0 ? Math.round((remaining / targetSeconds) * 100) : 0;

  return (
    <div className="rounded-2xl border border-hifit-royal/40 bg-obsidian p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Timer className="h-4 w-4 text-hifit-cyan" />
          <span className="font-mono text-xs font-bold uppercase text-hifit-cyan">
            {preset.label}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMuted((m) => !m)}
          aria-label={muted ? "Activar sonido" : "Silenciar"}
          className="rounded-lg border border-white/10 p-1.5 text-silver hover:text-white cursor-pointer"
        >
          {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>
      </div>

      <p className="mt-1.5 text-xs text-silver">{preset.hint}</p>

      <div className="mt-4 flex items-center justify-between gap-4">
        <div className="font-display text-5xl font-bold italic text-white tabular-nums">
          {String(remaining).padStart(2, "0")}s
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-hifit-blue px-4 py-2.5 text-xs font-bold uppercase text-white hover:bg-hifit-royal cursor-pointer"
          >
            {running ? (
              <>
                <Pause className="h-4 w-4" />
                Pausar
              </>
            ) : (
              <>
                <Play className="h-4 w-4" />
                Iniciar
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setRemaining(targetSeconds);
            }}
            aria-label="Reiniciar temporizador"
            className="rounded-xl border border-white/15 bg-carbon p-2.5 text-silver hover:text-white cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-carbon">
        <div
          className="h-full bg-hifit-cyan transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Presets rápidos de descanso / tempo */}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {[
          { label: "4s (4 All)", sec: 4 },
          { label: "10s (Raping)", sec: 10 },
          { label: "16s (Bionic)", sec: 16 },
          { label: "25s (120 lpm)", sec: 25 },
          { label: "45s (Recuperación)", sec: 45 },
        ].map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => selectDuration(p.sec)}
            className={`rounded-md px-2.5 py-1 font-mono text-[10px] font-semibold cursor-pointer ${
              targetSeconds === p.sec
                ? "bg-hifit-blue/30 text-sky-300 border border-hifit-cyan/50"
                : "bg-carbon text-silver border border-white/10 hover:text-white"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>
    </div>
  );
}
