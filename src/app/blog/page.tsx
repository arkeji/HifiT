import Link from "next/link";
import { BookOpen, ArrowLeft } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { BRAND_NAME } from "@/lib/constants";

export default function BlogPage() {
  return (
    <div className="flex min-h-screen flex-col bg-carbon text-white">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-20">
        <div className="max-w-xl rounded-2xl border border-white/10 bg-obsidian p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-hifit-blue/20 border border-hifit-royal/40 text-hifit-cyan">
            <BookOpen className="h-6 w-6" />
          </div>
          <span className="mt-4 inline-block font-mono text-xs uppercase tracking-widest text-hifit-cyan">
            Próxima Fase • Divulgación {BRAND_NAME}
          </span>
          <h1 className="mt-2 font-display text-3xl font-bold italic uppercase text-white">
            Blog Técnico y Biomecánica
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-silver">
            Artículos científicos sobre efecto EPOC, cadenas musculares,
            propiocepción y técnicas avanzadas de entrenamiento estarán
            disponibles aquí en la siguiente fase.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 rounded-xl border border-hifit-royal px-5 py-2.5 text-sm font-semibold text-white hover:bg-hifit-blue/20"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver al inicio
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
