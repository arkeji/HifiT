import React from "react";
import Link from "next/link";
import { HifitLogo } from "@/components/HifitLogo";
import { BRAND_CREATOR, BRAND_NAME, BRAND_TAGLINE } from "@/lib/constants";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-carbon">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <HifitLogo size="md" showTagline />
            <p className="mt-4 max-w-md text-sm leading-relaxed text-silver">
              {BRAND_NAME} ({BRAND_TAGLINE}) es el método desarrollado por{" "}
              <span className="text-white font-medium">{BRAND_CREATOR}</span> que
              fusiona biomecánica natural, entrenamiento funcional, musculación,
              Pilates, suspensión e intervalos de alta intensidad en sesiones de 35
              a 50 minutos.
            </p>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Plataforma
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-silver">
              <li>
                <Link href="/#el-sistema" className="hover:text-white transition-colors">
                  El Sistema {BRAND_NAME}
                </Link>
              </li>
              <li>
                <Link href="/#para-quien" className="hover:text-white transition-colors">
                  Para Quién es {BRAND_NAME}
                </Link>
              </li>
              <li>
                <Link href="/entrenador" className="hover:text-white transition-colors">
                  Entrenador Virtual IA
                </Link>
              </li>
              <li>
                <Link href="/catalogo" className="hover:text-white transition-colors">
                  Tienda Oficial
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Conocimiento
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-silver">
              <li>
                <Link href="/#obras" className="hover:text-white transition-colors">
                  Obras de {BRAND_CREATOR}
                </Link>
              </li>
              <li>
                <Link href="/#curiosidades-blog" className="hover:text-white transition-colors">
                  ¿Sabías que...?
                </Link>
              </li>
              <li>
                <Link href="/blog" className="hover:text-white transition-colors">
                  Blog Técnico
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-white transition-colors">
                  Acceso Miembros
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-silver sm:flex-row sm:items-center">
          <p>
            © 2018–2026 {BRAND_NAME} — {BRAND_TAGLINE}. Creado por{" "}
            {BRAND_CREATOR}.
          </p>
          <p className="font-mono text-[11px] text-silver/80">
            PLANOS ANATÓMICOS: SAGITAL • FRONTAL • TRANSVERSAL
          </p>
        </div>
      </div>
    </footer>
  );
}
