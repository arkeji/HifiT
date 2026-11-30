import React, { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft, ClipboardList, TrendingUp, CheckCircle2 } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { BRAND_NAME } from "@/lib/constants";

async function HojaControlContent() {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?redirect=/entrenador/hoja-control");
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

  const { data: cycles } = await supabase
    .from("training_cycles")
    .select("*")
    .eq("user_id", user.id)
    .order("cycle_number", { ascending: false });

  const currentCycle = cycles?.[0] ?? null;

  const { data: logs } = currentCycle
    ? await supabase
        .from("workout_logs")
        .select("*")
        .eq("cycle_id", currentCycle.id)
        .order("week_number", { ascending: true })
        .order("day_number", { ascending: true })
    : { data: [] };

  const allLogs = logs ?? [];
  const completedLogs = allLogs.filter((l) => Boolean(l.completed_at));
  const adherence = Math.round((completedLogs.length / 16) * 100);
  const totalExCompleted = allLogs.reduce(
    (sum, l) => sum + (l.completed_exercises || 0),
    0
  );
  const totalExPlanned = allLogs.reduce(
    (sum, l) => sum + (l.total_exercises || 0),
    0
  );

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
        {currentCycle && (
          <span className="rounded-full border border-hifit-cyan/40 bg-hifit-blue/20 px-3.5 py-1 font-mono text-xs font-bold uppercase text-sky-300">
            Ciclo #{currentCycle.cycle_number} • {currentCycle.start_date} →{" "}
            {currentCycle.end_date}
          </span>
        )}
      </div>

      {/* Métricas en Azul Biomecánico */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <div className="rounded-2xl border border-hifit-royal/40 bg-obsidian p-6">
          <div className="flex items-center justify-between text-xs font-mono uppercase text-hifit-cyan">
            <span>Adherencia del Ciclo</span>
            <TrendingUp className="h-4 w-4" />
          </div>
          <div className="mt-3 font-display text-4xl font-bold italic text-white">
            {adherence}%
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-carbon">
            <div
              className="h-full bg-gradient-to-r from-hifit-blue to-hifit-cyan"
              style={{ width: `${adherence}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-hifit-royal/40 bg-obsidian p-6">
          <div className="flex items-center justify-between text-xs font-mono uppercase text-hifit-cyan">
            <span>Sesiones Completadas</span>
            <CheckCircle2 className="h-4 w-4" />
          </div>
          <div className="mt-3 font-display text-4xl font-bold italic text-white">
            {completedLogs.length} / 16
          </div>
          <p className="mt-2 text-xs text-silver">
            4 días/semana × 4 semanas
          </p>
        </div>

        <div className="rounded-2xl border border-hifit-royal/40 bg-obsidian p-6">
          <div className="flex items-center justify-between text-xs font-mono uppercase text-hifit-cyan">
            <span>Bloques Ejecutados</span>
            <ClipboardList className="h-4 w-4" />
          </div>
          <div className="mt-3 font-display text-4xl font-bold italic text-white">
            {totalExCompleted} / {totalExPlanned}
          </div>
          <p className="mt-2 text-xs text-silver">
            Comparativa mes a mes {BRAND_NAME}
          </p>
        </div>
      </div>

      {/* Tabla Comparativa de las 16 Sesiones */}
      {!currentCycle ? (
        <div className="rounded-2xl border border-white/10 bg-obsidian p-10 text-center text-sm text-silver">
          Aún no tienes ciclos generados. Inicia tu primer ciclo en{" "}
          <Link href="/entrenador" className="text-hifit-cyan underline">
            /entrenador
          </Link>
          .
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-white/10 bg-obsidian p-6">
          <h2 className="font-display text-xl font-bold italic uppercase text-white">
            Registro de Cumplimiento — Ciclo #{currentCycle.cycle_number}
          </h2>
          <table className="mt-5 w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 font-mono text-[10px] uppercase text-hifit-cyan">
                <th className="py-3 pr-4">Sesión</th>
                <th className="py-3 pr-4">Estado</th>
                <th className="py-3 pr-4">Cumplimiento</th>
                <th className="py-3 pr-4">Carga / Variante</th>
                <th className="py-3 pr-4">Notas</th>
                <th className="py-3 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {allLogs.map((log) => {
                const notesObj =
                  (log.weights_or_progression_notes as {
                    weight_used?: string;
                    notes?: string;
                  }) ?? {};
                const done = Boolean(log.completed_at);

                return (
                  <tr key={log.id} className="hover:bg-white/[0.02]">
                    <td className="py-3 pr-4 font-mono font-semibold text-white">
                      Sem {log.week_number} • Día {log.day_number}
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className={`rounded px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                          done
                            ? "bg-hifit-blue/25 text-sky-300 border border-hifit-cyan/40"
                            : "bg-carbon text-silver border border-white/10"
                        }`}
                      >
                        {done ? "Completada" : "Pendiente"}
                      </span>
                    </td>
                    <td className="py-3 pr-4 font-mono text-white">
                      {log.completed_exercises}/{log.total_exercises}
                    </td>
                    <td className="py-3 pr-4 text-silver">
                      {notesObj.weight_used || "—"}
                    </td>
                    <td className="py-3 pr-4 max-w-xs truncate text-silver">
                      {notesObj.notes || "—"}
                    </td>
                    <td className="py-3 text-right">
                      <Link
                        href={`/entrenador/sesion/${log.id}`}
                        className="font-mono text-xs font-semibold text-hifit-cyan hover:text-white"
                      >
                        Abrir →
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Historial de Ciclos */}
      {cycles && cycles.length > 1 && (
        <div className="rounded-2xl border border-white/10 bg-obsidian p-6">
          <h3 className="font-display text-lg font-bold italic uppercase text-white">
            Evolución de Ciclos (Mes a Mes)
          </h3>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {cycles.map((c) => (
              <div
                key={c.id}
                className="rounded-xl border border-white/10 bg-carbon p-4"
              >
                <div className="font-mono text-xs font-bold text-hifit-cyan">
                  Ciclo #{c.cycle_number}
                </div>
                <div className="mt-1 text-xs text-silver">
                  {c.start_date} → {c.end_date}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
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
