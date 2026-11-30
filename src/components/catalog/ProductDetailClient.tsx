"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ShoppingCart, CheckCircle2, AlertTriangle, Package } from "lucide-react";
import {
  CATEGORY_LABELS,
  isVariantDigital,
  type ProductWithVariants,
} from "@/lib/catalog";
import { ProductVisualFallback } from "@/components/catalog/ProductVisualFallback";
import { useCart } from "@/context/CartContext";

export function ProductDetailClient({ product }: { product: ProductWithVariants }) {
  const variants = product.product_variants;
  const [selectedId, setSelectedId] = useState<string>(variants[0]?.id ?? "");
  const [quantity, setQuantity] = useState(1);
  const { addItem } = useCart();

  const selectedVariant =
    variants.find((v) => v.id === selectedId) ?? variants[0] ?? null;

  const finalPrice = selectedVariant
    ? Number(product.base_price) + Number(selectedVariant.price_modifier)
    : Number(product.base_price);

  const stock = selectedVariant?.stock_quantity ?? 0;
  const outOfStock = stock <= 0;
  const digital = selectedVariant
    ? isVariantDigital(product.is_digital, selectedVariant.name, selectedVariant.sku)
    : product.is_digital;

  const handleAdd = () => {
    if (!selectedVariant || outOfStock) return;
    addItem(
      {
        key: selectedVariant.id,
        item_type: "product",
        product_id: product.id,
        variant_id: selectedVariant.id,
        name: product.name,
        variant_name: selectedVariant.name,
        sku: selectedVariant.sku,
        unit_price: finalPrice,
        max_stock: selectedVariant.stock_quantity,
        is_digital: digital,
        is_preorder: product.is_preorder,
        image: product.images?.[0] ?? null,
      },
      quantity
    );
  };

  return (
    <div className="space-y-8">
      <Link
        href="/catalogo"
        className="inline-flex items-center gap-2 text-sm font-medium text-silver hover:text-white transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Volver al Catálogo
      </Link>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Galería / Visual */}
        <div className="lg:col-span-6">
          <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-white/10 bg-obsidian">
            {product.images && product.images.length > 0 ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={product.images[0]}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <ProductVisualFallback
                category={product.category}
                name={product.name}
                isPreorder={product.is_preorder}
              />
            )}
          </div>
        </div>

        {/* Info y Selector de Variantes */}
        <div className="lg:col-span-6 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-hifit-cyan/40 bg-hifit-blue/15 px-3 py-1 font-mono text-[11px] font-semibold uppercase text-sky-300">
                {CATEGORY_LABELS[product.category]}
              </span>
              {product.is_preorder && (
                <span className="rounded-full border border-hifit-crimson/60 bg-hifit-crimson/20 px-3 py-1 font-mono text-[11px] font-bold uppercase text-hifit-rose">
                  Próximo Lanzamiento / Preventa
                </span>
              )}
              <span className="rounded-full border border-white/10 bg-obsidian px-3 py-1 font-mono text-[11px] text-silver">
                {digital ? "Entrega Digital" : "Envío Físico"}
              </span>
            </div>

            <h1 className="mt-4 font-display text-3xl font-bold italic uppercase tracking-wide text-white sm:text-4xl">
              {product.name}
            </h1>

            <div className="mt-4 flex items-baseline gap-4">
              <span className="font-display text-4xl font-bold text-white">
                ${finalPrice.toFixed(2)} USD
              </span>
              {selectedVariant && (
                <span className="font-mono text-xs text-silver">
                  SKU: {selectedVariant.sku}
                </span>
              )}
            </div>

            <p className="mt-5 text-base leading-relaxed text-silver">
              {product.description}
            </p>

            {/* Selector de Variantes */}
            {variants.length > 0 && (
              <div className="mt-8">
                <label className="block font-mono text-xs font-semibold uppercase tracking-wider text-white">
                  Selecciona una presentación / variante
                </label>
                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {variants.map((variant) => {
                    const isSelected = variant.id === selectedVariant?.id;
                    const vPrice =
                      Number(product.base_price) + Number(variant.price_modifier);
                    const vOut = variant.stock_quantity <= 0;

                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => {
                          setSelectedId(variant.id);
                          setQuantity(1);
                        }}
                        className={`flex flex-col rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                          isSelected
                            ? "border-hifit-cyan bg-hifit-blue/20 text-white"
                            : "border-white/10 bg-obsidian text-silver hover:border-white/25 hover:text-white"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-white">
                            {variant.name}
                          </span>
                          <span className="font-mono text-xs font-semibold text-hifit-cyan">
                            ${vPrice.toFixed(2)}
                          </span>
                        </div>
                        <span
                          className={`mt-1 font-mono text-[11px] ${
                            vOut ? "text-hifit-rose" : "text-silver"
                          }`}
                        >
                          {vOut ? "Agotado" : `${variant.stock_quantity} disponibles`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Stock & Botón de Acción */}
          <div className="mt-8 rounded-2xl border border-white/10 bg-obsidian p-5">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                {outOfStock ? (
                  <>
                    <AlertTriangle className="h-4 w-4 text-hifit-rose" />
                    <span className="font-semibold text-hifit-rose">Agotado</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-hifit-cyan" />
                    <span className="text-white">
                      {product.is_preorder
                        ? "Disponible para reserva en preventa"
                        : `${stock} unidades en inventario`}
                    </span>
                  </>
                )}
              </div>

              {!outOfStock && (
                <div className="flex items-center gap-2">
                  <Package className="h-4 w-4 text-silver" />
                  <select
                    aria-label="Cantidad"
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    className="rounded-lg border border-white/15 bg-carbon px-2.5 py-1 font-mono text-xs text-white focus:border-hifit-cyan focus:outline-none"
                  >
                    {Array.from({ length: Math.min(10, stock) }, (_, i) => i + 1).map(
                      (n) => (
                        <option key={n} value={n}>
                          Cant: {n}
                        </option>
                      )
                    )}
                  </select>
                </div>
              )}
            </div>

            <button
              type="button"
              disabled={outOfStock || !selectedVariant}
              onClick={handleAdd}
              className={`mt-4 inline-flex w-full items-center justify-center gap-2.5 rounded-xl px-6 py-4 text-sm font-bold uppercase tracking-wide text-white transition-all ${
                outOfStock
                  ? "cursor-not-allowed bg-white/10 text-silver"
                  : product.is_preorder
                  ? "cursor-pointer bg-hifit-crimson hover:bg-hifit-rose shadow-lg shadow-hifit-crimson/30"
                  : "cursor-pointer bg-hifit-blue hover:bg-hifit-royal shadow-lg shadow-hifit-blue/30"
              }`}
            >
              <ShoppingCart className="h-4 w-4" />
              {outOfStock
                ? "Agotado"
                : product.is_preorder
                ? "Reservar en Preventa / Lista Prioritaria"
                : "Agregar al Carrito"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
