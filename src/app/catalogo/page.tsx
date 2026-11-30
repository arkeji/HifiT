import React, { Suspense } from "react";
import { connection } from "next/server";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CatalogClient } from "@/components/catalog/CatalogClient";
import { fetchCatalogProducts } from "@/lib/catalog";
import { BRAND_NAME } from "@/lib/constants";

async function CatalogContent() {
  // Read the catalog at request time so the build never queries Supabase.
  await connection();
  const products = await fetchCatalogProducts();
  return <CatalogClient products={products} />;
}

export default function CatalogoPage() {
  return (
    <div className="flex min-h-screen flex-col bg-carbon text-white">
      <Navbar />

      <main className="flex-1 py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-3xl">
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-hifit-cyan">
              Tienda Oficial {BRAND_NAME}
            </span>
            <h1 className="mt-2 font-display text-3xl font-bold italic uppercase tracking-wide text-white sm:text-5xl">
              Catálogo Oficial
            </h1>
            <p className="mt-3 text-base text-silver">
              Obras de Iván Hamilton, equipamiento biomecánico, indumentaria técnica
              y suplementación respaldada por el sistema {BRAND_NAME}.
            </p>
          </div>

          <Suspense
            fallback={
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-96 animate-pulse rounded-2xl border border-white/10 bg-obsidian"
                  />
                ))}
              </div>
            }
          >
            <CatalogContent />
          </Suspense>
        </div>
      </main>

      <Footer />
    </div>
  );
}
