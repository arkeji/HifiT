"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Search, Sparkles, ArrowUpDown, ChevronRight, ShoppingCart } from "lucide-react";
import type { ProductCategory } from "@/types/database";
import { CATEGORY_LABELS, type ProductWithVariants } from "@/lib/catalog";
import { ProductVisualFallback } from "@/components/catalog/ProductVisualFallback";
import { AI_SUBSCRIPTION_CART_ITEM, useCart } from "@/context/CartContext";
import { BRAND_NAME } from "@/lib/constants";

type CategoryFilter = "all" | ProductCategory;
type SortOption = "featured" | "price-asc" | "price-desc";

const FILTER_OPTIONS: { id: CategoryFilter; label: string }[] = [
  { id: "all", label: "Todos" },
  { id: "book", label: "Libros" },
  { id: "accessory", label: "Accesorios" },
  { id: "apparel", label: "Ropa Deportiva" },
  { id: "supplement", label: "Suplementos" },
];

export function CatalogClient({ products }: { products: ProductWithVariants[] }) {
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const { addItem } = useCart();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      if (category !== "all" && p.category !== category) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => Number(a.base_price) - Number(b.base_price));
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => Number(b.base_price) - Number(a.base_price));
    }
    return list;
  }, [products, category, search, sortBy]);

  return (
    <div className="space-y-10">
      {/* Banner destacado Suscripción Entrenador Virtual HIFIT IA */}
      <div className="relative overflow-hidden rounded-2xl border border-hifit-royal/50 bg-gradient-to-r from-obsidian via-carbon to-hifit-blue/25 p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-hifit-cyan/40 bg-hifit-blue/20 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-sky-300">
              <Sparkles className="h-3.5 w-3.5" />
              MEMBRESÍA MENSUAL • ENTRENADOR VIRTUAL {BRAND_NAME} IA
            </span>
            <h2 className="mt-3 font-display text-2xl font-bold italic uppercase tracking-wide text-white sm:text-3xl">
              Activa tus ciclos de 4 semanas con IA y Hoja de Control
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-silver">
              Rutinas personalizadas de 4 días/semana (35–50 min), filtradas por tu
              perfil clínico, lesiones y equipo disponible. Renovación mensual.
            </p>
          </div>

          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center lg:shrink-0">
            <div className="text-left sm:text-right">
              <div className="font-display text-3xl font-bold text-white">
                $29.00 <span className="text-sm font-normal text-silver">/ mes</span>
              </div>
              <div className="font-mono text-[11px] text-hifit-cyan">
                Acceso inmediato al confirmar pago
              </div>
            </div>
            <button
              type="button"
              onClick={() => addItem(AI_SUBSCRIPTION_CART_ITEM, 1)}
              className="inline-flex items-center gap-2 rounded-xl bg-hifit-blue px-5 py-3.5 text-sm font-bold uppercase tracking-wide text-white shadow-lg shadow-hifit-blue/30 transition-all hover:bg-hifit-royal cursor-pointer"
            >
              <ShoppingCart className="h-4 w-4" />
              Agregar Suscripción
            </button>
          </div>
        </div>
      </div>

      {/* Controles de Filtro, Búsqueda y Ordenamiento */}
      <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-obsidian p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          {FILTER_OPTIONS.map((opt) => {
            const active = category === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setCategory(opt.id)}
                className={`rounded-lg px-3.5 py-2 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  active
                    ? "bg-hifit-blue text-white shadow shadow-hifit-blue/30"
                    : "border border-white/10 bg-carbon text-silver hover:border-white/25 hover:text-white"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div className="relative sm:col-span-8">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-silver" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar libros, ligas, franelas, creatina..."
              className="w-full rounded-xl border border-white/10 bg-carbon py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-silver/60 focus:border-hifit-cyan focus:outline-none"
            />
          </div>

          <div className="relative sm:col-span-4">
            <ArrowUpDown className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-silver" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Ordenar productos por precio"
              className="w-full appearance-none rounded-xl border border-white/10 bg-carbon py-2.5 pl-10 pr-4 text-sm text-white focus:border-hifit-cyan focus:outline-none"
            >
              <option value="featured">Ordenar: Destacados</option>
              <option value="price-asc">Precio: Menor a mayor</option>
              <option value="price-desc">Precio: Mayor a menor</option>
            </select>
          </div>
        </div>
      </div>

      {/* Grid de Productos */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-obsidian p-12 text-center">
          <p className="font-display text-xl font-bold uppercase text-white">
            No se encontraron productos
          </p>
          <p className="mt-2 text-sm text-silver">
            Prueba cambiando la categoría o limpiando el término de búsqueda.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((product) => {
            const variants = product.product_variants;
            const totalStock = variants.reduce((sum, v) => sum + v.stock_quantity, 0);
            const prices = variants.map(
              (v) => Number(product.base_price) + Number(v.price_modifier)
            );
            const minPrice =
              prices.length > 0 ? Math.min(...prices) : Number(product.base_price);
            const maxPrice =
              prices.length > 0 ? Math.max(...prices) : Number(product.base_price);
            const hasImage = product.images && product.images.length > 0;

            return (
              <article
                key={product.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-obsidian transition-all hover:border-hifit-royal/60"
              >
                <Link
                  href={`/catalogo/${product.slug}`}
                  className="relative aspect-[4/3] w-full overflow-hidden border-b border-white/10 bg-carbon"
                >
                  {hasImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <ProductVisualFallback
                      category={product.category}
                      name={product.name}
                      isPreorder={product.is_preorder}
                    />
                  )}

                  <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                    <span className="rounded-md border border-white/15 bg-carbon/90 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase text-silver backdrop-blur">
                      {CATEGORY_LABELS[product.category]}
                    </span>
                    {product.is_preorder && (
                      <span className="rounded-md border border-hifit-crimson/60 bg-hifit-crimson/90 px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-white">
                        Próximo Lanzamiento / Preventa
                      </span>
                    )}
                  </div>
                </Link>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <Link href={`/catalogo/${product.slug}`}>
                      <h3 className="font-display text-lg font-bold italic uppercase leading-snug text-white group-hover:text-hifit-cyan transition-colors">
                        {product.name}
                      </h3>
                    </Link>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-silver">
                      {product.description}
                    </p>
                  </div>

                  <div className="mt-5 border-t border-white/10 pt-4">
                    <div className="flex items-baseline justify-between">
                      <div>
                        <span className="font-display text-2xl font-bold text-white">
                          ${minPrice.toFixed(2)}
                        </span>
                        {maxPrice > minPrice && (
                          <span className="ml-1 font-mono text-xs text-silver">
                            – ${maxPrice.toFixed(2)}
                          </span>
                        )}
                      </div>

                      <span
                        className={`font-mono text-[11px] font-semibold ${
                          totalStock > 0 ? "text-hifit-cyan" : "text-hifit-rose"
                        }`}
                      >
                        {totalStock > 0
                          ? product.is_preorder
                            ? "Preventa abierta"
                            : `Stock: ${totalStock}`
                          : "Agotado"}
                      </span>
                    </div>

                    <Link
                      href={`/catalogo/${product.slug}`}
                      className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-hifit-royal/60 bg-hifit-blue/15 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-all hover:bg-hifit-blue"
                    >
                      {variants.length > 1 ? "Seleccionar Variante" : "Ver Detalle"}
                      <ChevronRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
