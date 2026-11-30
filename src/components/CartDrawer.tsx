"use client";

import React from "react";
import Link from "next/link";
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight, Sparkles } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { BRAND_NAME } from "@/lib/constants";

export function CartDrawer() {
  const { items, isOpen, closeCart, updateQuantity, removeItem, subtotal, totalItems } =
    useCart();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-sm"
        onClick={closeCart}
        aria-hidden="true"
      />

      {/* Drawer Panel */}
      <aside
        aria-label={`Carrito de compras ${BRAND_NAME}`}
        className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-white/10 bg-carbon text-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-hifit-cyan" />
            <h2 className="font-display text-lg font-bold italic uppercase tracking-wide">
              Tu Carrito ({totalItems})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Cerrar carrito"
            className="rounded-lg border border-white/10 p-1.5 text-silver hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-obsidian text-silver">
                <ShoppingBag className="h-7 w-7" />
              </div>
              <p className="mt-4 font-display text-lg font-bold uppercase text-white">
                Tu carrito está vacío
              </p>
              <p className="mt-1.5 max-w-xs text-sm text-silver">
                Explora los libros de Iván Hamilton, accesorios funcionales o activa
                tu Entrenador Virtual {BRAND_NAME}.
              </p>
              <Link
                href="/catalogo"
                onClick={closeCart}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-hifit-blue px-5 py-2.5 text-sm font-bold uppercase text-white hover:bg-hifit-royal"
              >
                Ver Catálogo
              </Link>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map((item) => (
                <li
                  key={item.key}
                  className="rounded-xl border border-white/10 bg-obsidian p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {item.item_type === "subscription" && (
                          <span className="inline-flex items-center gap-1 rounded bg-hifit-blue/25 border border-hifit-royal/50 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-sky-300">
                            <Sparkles className="h-2.5 w-2.5" />
                            Suscripción IA
                          </span>
                        )}
                        {item.is_preorder && (
                          <span className="rounded bg-hifit-crimson/20 border border-hifit-crimson/50 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-hifit-rose">
                            Preventa
                          </span>
                        )}
                        <span className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-silver">
                          {item.is_digital ? "Digital" : "Físico"}
                        </span>
                      </div>

                      <h3 className="mt-1.5 text-sm font-bold text-white leading-snug">
                        {item.name}
                      </h3>
                      <p className="mt-0.5 text-xs text-silver">{item.variant_name}</p>
                      <p className="mt-0.5 font-mono text-[10px] text-silver/70">
                        SKU: {item.sku}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(item.key)}
                      aria-label={`Eliminar ${item.name}`}
                      className="rounded-lg p-1.5 text-silver hover:bg-hifit-crimson/15 hover:text-hifit-rose cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
                    <div className="inline-flex items-center rounded-lg border border-white/15 bg-carbon">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.key, item.quantity - 1)}
                        aria-label="Disminuir cantidad"
                        className="p-1.5 text-silver hover:text-white cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-8 text-center font-mono text-xs font-semibold text-white">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.key, item.quantity + 1)}
                        disabled={item.quantity >= item.max_stock}
                        aria-label="Aumentar cantidad"
                        className="p-1.5 text-silver hover:text-white disabled:opacity-40 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="font-display text-base font-bold text-white">
                      ${(item.unit_price * item.quantity).toFixed(2)}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-white/10 bg-obsidian p-5">
            <div className="flex items-center justify-between text-sm text-silver">
              <span>Subtotal</span>
              <span className="font-display text-2xl font-bold text-white">
                ${subtotal.toFixed(2)} USD
              </span>
            </div>
            <p className="mt-1 text-xs text-silver/80">
              Envío o acceso digital confirmado al finalizar el pago.
            </p>
            <Link
              href="/checkout"
              onClick={closeCart}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-hifit-blue px-5 py-3.5 text-sm font-bold uppercase tracking-wide text-white shadow-lg shadow-hifit-blue/30 transition-all hover:bg-hifit-royal"
            >
              Ir al Checkout
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
