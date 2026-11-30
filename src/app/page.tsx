import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Layers,
  Activity,
  BookOpen,
  Sparkles,
  ShoppingBag,
  Compass,
  Zap,
  ChevronRight,
  Award,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { BiomechBackground } from "@/components/landing/BiomechBackground";
import { AudienceTabs } from "@/components/landing/AudienceTabs";
import { CuriositiesCarousel } from "@/components/landing/CuriositiesCarousel";
import {
  BRAND_CREATOR,
  BRAND_NAME,
  HIFIT_TECHNIQUES,
  UNIPODAL_BALANCES,
} from "@/lib/constants";

const BLOG_PREVIEWS = [
  {
    category: "Metabolismo • HIIT",
    readTime: "6 min lectura",
    title: "Efecto EPOC: Por qué sigues quemando calorías hasta 72 horas después",
    excerpt:
      "Análisis fisiológico del déficit de oxígeno post-ejercicio y cómo las series intercaladas de HIFIT elevan el gasto calórico basal.",
  },
  {
    category: "Biomecánica • Cadenas",
    readTime: "5 min lectura",
    title: "Cadenas cinéticas cerradas vs. abiertas: transferencia real y seguridad articular",
    excerpt:
      "Por qué los push ups, sentadillas unipodales y suspensiones reclutan mayor musculatura estabilizadora que las máquinas guiadas.",
  },
  {
    category: "Neurofisiología • Fuerza",
    readTime: "7 min lectura",
    title: "Tiempo bajo tensión y puentes cruzados: la ciencia detrás de Bionic y Sempli",
    excerpt:
      "Cómo las velocidades controladas (8s/8s) y las fases excéntricas de 7s optimizan el reclutamiento de fibras tipo I, IIa y IIb.",
  },
];

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-carbon text-white">
      <Navbar />

      <main className="flex-1">
        {/* ================================================================
            HERO SECTION
           ================================================================ */}
        <section className="relative overflow-hidden border-b border-white/10 pt-14 pb-20 sm:pt-20 sm:pb-28">
          <BiomechBackground />

          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7">
                <div className="inline-flex items-center gap-2 rounded-full border border-hifit-cyan/40 bg-hifit-blue/15 px-3.5 py-1.5 text-[11px] font-mono font-semibold tracking-wider text-sky-300 uppercase">
                  <span className="h-2 w-2 rounded-full bg-hifit-cyan animate-pulse" />
                  SISTEMA DE ENTRENAMIENTO INTEGRAL • CIENCIA Y BIOMECÁNICA
                </div>

                <h1 className="mt-6 font-display text-4xl font-bold italic uppercase leading-[1.06] tracking-tight text-white sm:text-5xl lg:text-6xl">
                  Un cuerpo funcional, estético y fuerte en solo{" "}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-hifit-royal">
                    35 a 50 minutos
                  </span>{" "}
                  al día.
                </h1>

                <p className="mt-6 max-w-2xl text-base leading-relaxed text-silver sm:text-lg">
                  La fusión científica de musculación, gimnasia, Pilates, HIIT,
                  funcional y suspensión que respeta tu biomecánica natural,
                  activa el{" "}
                  <span className="text-white font-semibold">
                    efecto EPOC hasta por 72 horas
                  </span>{" "}
                  y se adapta a cualquier condición física, sin depender de
                  máquinas sofisticadas.
                </p>

                <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
                  <Link
                    href="/entrenador"
                    className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-hifit-blue px-6 py-3.5 text-sm font-bold uppercase tracking-wide text-white shadow-xl shadow-hifit-blue/30 transition-all hover:bg-hifit-royal hover:-translate-y-0.5"
                  >
                    <Sparkles className="h-4 w-4" />
                    Activar mi Entrenador Virtual
                    <ArrowRight className="h-4 w-4" />
                  </Link>

                  <Link
                    href="/catalogo"
                    className="inline-flex items-center justify-center gap-2.5 rounded-xl border border-white/30 bg-obsidian/80 px-6 py-3.5 text-sm font-bold uppercase tracking-wide text-white transition-all hover:border-hifit-crimson hover:bg-hifit-crimson/10"
                  >
                    <ShoppingBag className="h-4 w-4 text-hifit-rose" />
                    Explorar Tienda Oficial
                  </Link>
                </div>

                <div className="mt-10 grid grid-cols-3 gap-4 border-t border-white/10 pt-6 max-w-lg">
                  <div>
                    <div className="font-display text-2xl font-bold text-white">
                      35–50m
                    </div>
                    <div className="text-xs text-silver">Sesión ejecutiva</div>
                  </div>
                  <div>
                    <div className="font-display text-2xl font-bold text-hifit-cyan">
                      4 Días
                    </div>
                    <div className="text-xs text-silver">Frecuencia semanal</div>
                  </div>
                  <div>
                    <div className="font-display text-2xl font-bold text-hifit-rose">
                      72h EPOC
                    </div>
                    <div className="text-xs text-silver">Consumo residual</div>
                  </div>
                </div>
              </div>

              {/* Panel técnico derecho */}
              <div className="lg:col-span-5">
                <div className="relative rounded-2xl border border-hifit-royal/40 bg-obsidian/90 p-6 shadow-2xl shadow-hifit-blue/10 backdrop-blur">
                  <div className="flex items-center justify-between border-b border-white/10 pb-4">
                    <div>
                      <span className="font-mono text-[11px] uppercase tracking-widest text-hifit-cyan">
                        ARQUITECTURA {BRAND_NAME}
                      </span>
                      <h2 className="font-display text-lg font-bold uppercase text-white">
                        Matriz Biomecánica de Sesión
                      </h2>
                    </div>
                    <span className="rounded-md bg-hifit-crimson/20 border border-hifit-crimson/40 px-2.5 py-1 font-mono text-[11px] font-semibold text-hifit-rose">
                      HIIT + EPOC
                    </span>
                  </div>

                  <div className="mt-5 space-y-3.5">
                    <div className="rounded-xl border border-white/10 bg-carbon/80 p-4">
                      <div className="flex items-center justify-between text-xs font-mono text-hifit-cyan">
                        <span>01 / CALISTENIA INICIAL</span>
                        <span>TEMPERATURA & SNC</span>
                      </div>
                      <p className="mt-1.5 text-sm text-silver">
                        Movilidad articular progresiva para elevar temperatura corporal
                        y acelerar la conducción nerviosa.
                      </p>
                    </div>

                    <div className="rounded-xl border border-hifit-blue/30 bg-hifit-blue/10 p-4">
                      <div className="flex items-center justify-between text-xs font-mono text-white">
                        <span>02 / NÚCLEO INTEGRAL</span>
                        <span className="text-hifit-cyan">6–12 SERIES / MÚSCULO</span>
                      </div>
                      <p className="mt-1.5 text-sm text-white/85">
                        Series intercaladas combinando técnicas propias (Altres,
                        Relay, Raping, 4 All, Bionic, Sempli, Steel) y posturas
                        unipodales.
                      </p>
                    </div>

                    <div className="rounded-xl border border-white/10 bg-carbon/80 p-4">
                      <div className="flex items-center justify-between text-xs font-mono text-hifit-cyan">
                        <span>03 / HOJA DE CONTROL</span>
                        <span>CICLOS DE 4 SEMANAS</span>
                      </div>
                      <p className="mt-1.5 text-sm text-silver">
                        Registro de peso, repeticiones y fallo muscular para
                        comparar avances cada 5 semanas.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================
            LOS PILARES DEL MÉTODO HIFIT
           ================================================================ */}
        <section
          id="el-sistema"
          className="relative border-b border-white/10 py-20 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <span className="font-mono text-xs font-semibold uppercase tracking-widest text-hifit-cyan">
                Metodología Científica
              </span>
              <h2 className="mt-2 font-display text-3xl font-bold italic uppercase tracking-wide text-white sm:text-4xl">
                Los Pilares del Método {BRAND_NAME}
              </h2>
              <p className="mt-3 text-base text-silver">
                Diseñado para estimular fibras rápidas y lentas, sistema nervioso
                central, propiocepción y metabolismo en tiempo récord.
              </p>
            </div>

            {/* 3 Pilares principales */}
            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
              <article className="rounded-2xl border border-white/10 bg-obsidian p-7 transition-colors hover:border-hifit-royal/60">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-hifit-blue/20 border border-hifit-royal/40 text-hifit-cyan">
                  <Clock className="h-6 w-6" />
                </div>
                <h3 className="mt-5 font-display text-xl font-bold italic uppercase text-white">
                  Fitness Ejecutivo (35–50 min, 4 días/sem)
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-silver">
                  Resultados de entrenamientos extensos condensados en sesiones de
                  alta densidad. Ejecutable en casa, al aire libre o en gimnasio sin
                  depender de máquinas complejas.
                </p>
              </article>

              <article className="rounded-2xl border border-white/10 bg-obsidian p-7 transition-colors hover:border-hifit-royal/60">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-hifit-crimson/15 border border-hifit-crimson/40 text-hifit-rose">
                  <Layers className="h-6 w-6" />
                </div>
                <h3 className="mt-5 font-display text-xl font-bold italic uppercase text-white">
                  Cero Estancamiento y Progresión Real
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-silver">
                  Ciclos de 4 semanas bajo el principio de confusión muscular con
                  7 técnicas propias (Altres, Relay, Raping, 4 All, Bionic, Sempli,
                  Steel) y seguimiento comparativo en Hoja de Control.
                </p>
              </article>

              <article className="rounded-2xl border border-white/10 bg-obsidian p-7 transition-colors hover:border-hifit-royal/60">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-hifit-cyan/15 border border-hifit-cyan/40 text-hifit-cyan">
                  <Compass className="h-6 w-6" />
                </div>
                <h3 className="mt-5 font-display text-xl font-bold italic uppercase text-white">
                  Equilibrio, Propiocepción y Cadenas
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-silver">
                  Trabajo multiplanar en los 3 planos anatómicos (sagital, frontal y
                  transversal) integrado con posturas unipodales: Frontal, Lateral y
                  Sagital Balance.
                </p>
              </article>
            </div>

            {/* Técnicas Propias HIFIT */}
            <div className="mt-14 rounded-2xl border border-white/10 bg-obsidian/70 p-6 sm:p-8">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <span className="font-mono text-xs uppercase tracking-widest text-hifit-cyan">
                    Arsenal Técnico {BRAND_NAME}
                  </span>
                  <h3 className="mt-1 font-display text-2xl font-bold italic uppercase text-white">
                    7 Técnicas de Alta Intensidad y Control Motor
                  </h3>
                </div>
                <span className="font-mono text-xs text-silver">
                  CONTRACCIONES HETEROMÉTRICAS • ISOMÉTRICAS • AUXOTÓNICAS
                </span>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {HIFIT_TECHNIQUES.map((tech) => (
                  <div
                    key={tech.name}
                    className="rounded-xl border border-white/10 bg-carbon p-4 transition-colors hover:border-hifit-cyan/50"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display text-lg font-bold italic uppercase text-white">
                        {tech.name}
                      </span>
                      <Zap className="h-3.5 w-3.5 text-hifit-cyan" />
                    </div>
                    <div className="mt-0.5 font-mono text-[11px] text-hifit-cyan">
                      {tech.subtitle}
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-silver">
                      {tech.summary}
                    </p>
                  </div>
                ))}

                {/* Tarjeta 8: Posturas Unipodales */}
                <div className="rounded-xl border border-hifit-royal/40 bg-hifit-blue/15 p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-lg font-bold italic uppercase text-white">
                      3 Balances
                    </span>
                    <Activity className="h-3.5 w-3.5 text-sky-300" />
                  </div>
                  <div className="mt-0.5 font-mono text-[11px] text-sky-300">
                    Posturas Unipodales Base
                  </div>
                  <ul className="mt-2 space-y-1 text-xs text-white/85">
                    {UNIPODAL_BALANCES.map((b) => (
                      <li key={b.name}>• {b.name}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================
            UN SISTEMA VERDADERAMENTE INTEGRAL (PARA TODOS)
           ================================================================ */}
        <section
          id="para-quien"
          className="border-b border-white/10 bg-biomech-grid-fine py-20 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <span className="font-mono text-xs font-semibold uppercase tracking-widest text-hifit-cyan">
                Adaptabilidad Clínica y Deportiva
              </span>
              <h2 className="mt-2 font-display text-3xl font-bold italic uppercase tracking-wide text-white sm:text-4xl">
                Un Sistema Verdaderamente Integral
              </h2>
              <p className="mt-3 text-base text-silver">
                Desde atletas de alto rendimiento hasta personas en rehabilitación o
                con falta de tiempo: selecciona tu perfil para ver cómo se adapta{" "}
                {BRAND_NAME}.
              </p>
            </div>

            <AudienceTabs />
          </div>
        </section>

        {/* ================================================================
            SOBRE LA MARCA Y OBRAS DE IVÁN HAMILTON
           ================================================================ */}
        <section id="obras" className="border-b border-white/10 py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
              <div className="lg:col-span-5">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-obsidian px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-silver">
                  <Award className="h-3.5 w-3.5 text-hifit-cyan" />
                  Historia y Legado
                </div>
                <h2 className="mt-4 font-display text-3xl font-bold italic uppercase tracking-wide text-white sm:text-4xl">
                  Creado por {BRAND_CREATOR}
                </h2>
                <p className="mt-4 text-base leading-relaxed text-silver">
                  Desarrollado entre{" "}
                  <span className="text-white font-semibold">2008 y 2016</span> y
                  publicado oficialmente en{" "}
                  <span className="text-white font-semibold">2018</span>,{" "}
                  {BRAND_NAME} nace en la preparación de atletas de{" "}
                  <span className="text-white">Fitness Coreográfico</span> y en la{" "}
                  <span className="text-white">rehabilitación clínica</span>.
                </p>
                <p className="mt-4 text-sm leading-relaxed text-silver">
                  El reto era condensar en 35 a 50 minutos diarios el estímulo de
                  pesas, calistenia, pliometría, Pilates, suspensión e intervalos
                  HIIT, respetando estrictamente la anatomía funcional y la
                  biomecánica de cada articulación.
                </p>

                <div className="mt-6 rounded-xl border border-white/10 bg-obsidian p-4">
                  <p className="font-mono text-xs italic text-hifit-cyan">
                    &ldquo;Tu cuerpo es tu máquina. La anatomía es una sola y se debe
                    respetar; la biomecánica es clave para el éxito.&rdquo;
                  </p>
                  <p className="mt-1.5 text-xs font-semibold text-white">
                    — {BRAND_CREATOR}
                  </p>
                </div>
              </div>

              {/* Vitrina de 2 obras hacia /catalogo */}
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-7">
                {/* Obra 1: Libro Oficial */}
                <div className="flex flex-col justify-between rounded-2xl border border-hifit-royal/40 bg-obsidian p-6">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="rounded-full bg-hifit-blue/20 border border-hifit-royal/50 px-3 py-1 font-mono text-[11px] font-semibold uppercase text-sky-300">
                        Disponible
                      </span>
                      <BookOpen className="h-5 w-5 text-hifit-cyan" />
                    </div>
                    <h3 className="mt-5 font-display text-xl font-bold italic uppercase text-white">
                      {BRAND_NAME}: Sistema de Entrenamiento Integral
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-silver">
                      La obra fundacional completa: historia, fisiología, cadenas
                      musculares, EPOC, las 7 técnicas propias, rutinas de 4 semanas
                      y Hoja de Control.
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-white/10">
                    <Link
                      href="/catalogo"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-hifit-blue px-4 py-2.5 text-sm font-bold uppercase tracking-wide text-white transition-colors hover:bg-hifit-royal"
                    >
                      Ver en Catálogo
                      <ChevronRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>

                {/* Obra 2: Guía Básica de Biomecánica Muscular (Preventa / Etiqueta Roja) */}
                <div className="flex flex-col justify-between rounded-2xl border border-hifit-crimson/50 bg-obsidian p-6 relative overflow-hidden">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="rounded-full bg-hifit-crimson/20 border border-hifit-crimson/50 px-3 py-1 font-mono text-[11px] font-bold uppercase text-hifit-rose">
                        Próximo Lanzamiento
                      </span>
                      <span className="font-mono text-[11px] font-bold text-hifit-rose">
                        F⃗ = m·a
                      </span>
                    </div>
                    <h3 className="mt-5 font-display text-xl font-bold italic uppercase text-white">
                      Guía Básica de Biomecánica Muscular
                    </h3>
                    <p className="mt-1 text-xs font-medium text-sky-300">
                      Principios Fundamentales, Anatomía en Movimiento y Análisis del
                      Ejercicio
                    </p>
                    <p className="mt-2.5 text-sm leading-relaxed text-silver">
                      Obra independiente enfocada en palancas, vectores de fuerza,
                      ejes articulares y análisis mecánico de cada movimiento.
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-white/10">
                    <Link
                      href="/catalogo"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-hifit-crimson bg-hifit-crimson/15 px-4 py-2.5 text-sm font-bold uppercase tracking-wide text-white transition-colors hover:bg-hifit-crimson"
                    >
                      Lista de Espera / Preventa
                      <ChevronRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================
            CARRUSEL INTERACTIVO DE CURIOSIDADES & BLOG TÉCNICO
           ================================================================ */}
        <section
          id="curiosidades-blog"
          className="border-b border-white/10 py-20 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mb-10">
              <span className="font-mono text-xs font-semibold uppercase tracking-widest text-hifit-cyan">
                Ciencia Aplicada
              </span>
              <h2 className="mt-2 font-display text-3xl font-bold italic uppercase tracking-wide text-white sm:text-4xl">
                Curiosidades Fisiológicas {BRAND_NAME}
              </h2>
            </div>

            <CuriositiesCarousel />

            {/* Vista previa de 3 artículos técnicos */}
            <div className="mt-16">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <span className="font-mono text-xs uppercase tracking-widest text-hifit-cyan">
                    Divulgación Técnica
                  </span>
                  <h3 className="mt-1 font-display text-2xl font-bold italic uppercase text-white sm:text-3xl">
                    Últimos Artículos del Blog
                  </h3>
                </div>
                <Link
                  href="/blog"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-hifit-cyan hover:text-white transition-colors"
                >
                  Explorar todo el Blog
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
                {BLOG_PREVIEWS.map((post) => (
                  <article
                    key={post.title}
                    className="flex flex-col justify-between rounded-2xl border border-white/10 bg-obsidian p-6 transition-all hover:border-hifit-royal/60"
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="text-hifit-cyan">{post.category}</span>
                        <span className="text-silver">{post.readTime}</span>
                      </div>
                      <h4 className="mt-4 font-display text-lg font-bold italic uppercase leading-snug text-white">
                        {post.title}
                      </h4>
                      <p className="mt-3 text-sm leading-relaxed text-silver">
                        {post.excerpt}
                      </p>
                    </div>

                    <Link
                      href="/blog"
                      className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-white hover:text-hifit-cyan transition-colors"
                    >
                      Leer artículo
                      <ChevronRight className="h-3.5 w-3.5" />
                    </Link>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================
            CTA FINAL DE CONVERSIÓN
           ================================================================ */}
        <section className="relative overflow-hidden py-20 sm:py-24">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="relative overflow-hidden rounded-3xl border border-hifit-royal/50 bg-gradient-to-br from-obsidian via-carbon to-hifit-blue/20 p-8 text-center sm:p-14">
              <span className="inline-flex items-center gap-2 rounded-full border border-hifit-crimson/50 bg-hifit-crimson/15 px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-hifit-rose">
                <Sparkles className="h-3.5 w-3.5" />
                ENTRENADOR VIRTUAL CON IA • CICLOS DE 4 SEMANAS
              </span>

              <h2 className="mt-5 font-display text-3xl font-bold italic uppercase tracking-wide text-white sm:text-5xl">
                Lleva la metodología {BRAND_NAME} a tu entrenamiento diario
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-base text-silver">
                Recibe tus ciclos personalizados de 4 días por semana, filtrados
                según tu equipo disponible, nivel y perfil clínico, con Hoja de
                Control digital integrada.
              </p>

              <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
                <Link
                  href="/entrenador"
                  className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-hifit-blue px-7 py-4 text-sm font-bold uppercase tracking-wide text-white shadow-xl shadow-hifit-blue/35 transition-all hover:bg-hifit-royal"
                >
                  Suscribirme al Entrenador IA
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center rounded-xl border border-white/20 px-7 py-4 text-sm font-bold uppercase tracking-wide text-white transition-colors hover:border-hifit-cyan"
                >
                  Ya tengo cuenta
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
