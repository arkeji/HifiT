"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  CreditCard,
  Landmark,
  Upload,
  CheckCircle2,
  MessageCircle,
  Lock,
  ArrowLeft,
  Loader2,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useCart } from "@/context/CartContext";
import { createClient } from "@/lib/supabase/client";
import { authFetch } from "@/lib/supabase/client-auth";
import { BRAND_NAME } from "@/lib/constants";

type PaymentMethod = "stripe" | "pago_movil" | "transferencia" | "zelle";

const PAYMENT_INSTRUCTIONS: Record<
  Exclude<PaymentMethod, "stripe">,
  { title: string; details: string[] }
> = {
  pago_movil: {
    title: "Datos para Pago Móvil",
    details: [
      "Banco: Banesco (0134)",
      "Teléfono: 0412-000-0000",
      "Cédula / RIF: V-00.000.000",
      "Concepto: Pedido HIFIT",
    ],
  },
  transferencia: {
    title: "Datos para Transferencia Bancaria",
    details: [
      "Banco: Mercantil / Banesco",
      "Cuenta Corriente: 0105-0000-00-0000000000",
      "Titular: Iván Hamilton / HIFIT",
    ],
  },
  zelle: {
    title: "Datos para Zelle (USD)",
    details: [
      "Correo Zelle: pagos@hifit.com",
      "Titular: HIFIT Training System",
      "Indicar tu nombre completo en el memo",
    ],
  },
};

export default function CheckoutPage() {
  const { items, subtotal, hasPhysicalItems, clearCart } = useCart();
  const [userId, setUserId] = useState<string | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");

  // Shipping (solo si hasPhysicalItems === true)
  const [addressLine, setAddressLine] = useState("");
  const [city, setCity] = useState("");
  const [stateRegion, setStateRegion] = useState("");
  const [postalNotes, setPostalNotes] = useState("");

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("pago_movil");
  const [paymentRef, setPaymentRef] = useState("");
  const [proofFile, setProofFile] = useState<File | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderId: string;
    paymentStatus: string;
    totalAmount: number;
  } | null>(null);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        setUserId(data.user.id);
        if (data.user.email) setEmail(data.user.email);
        const metaName = data.user.user_metadata?.full_name;
        if (typeof metaName === "string") setFullName(metaName);
      }
      setAuthChecked(true);
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!userId) {
      setErrorMsg("Debes iniciar sesión para confirmar tu pedido.");
      return;
    }

    if (items.length === 0) {
      setErrorMsg("Tu carrito está vacío.");
      return;
    }

    if (paymentMethod !== "stripe" && !paymentRef.trim() && !proofFile) {
      setErrorMsg(
        "Ingresa el número de referencia o adjunta el comprobante de pago."
      );
      return;
    }

    setSubmitting(true);

    try {
      const supabase = createClient();
      let uploadedProofPath: string | null = null;

      // Subir comprobante a Supabase Storage bucket 'payment-proofs'
      if (paymentMethod !== "stripe" && proofFile) {
        const cleanName = proofFile.name.replace(/[^a-zA-Z0-9._-]/g, "_");
        const storagePath = `${userId}/${Date.now()}-${cleanName}`;

        const { error: uploadErr } = await supabase.storage
          .from("payment-proofs")
          .upload(storagePath, proofFile, { upsert: false });

        if (uploadErr) {
          throw new Error(
            `Error subiendo comprobante: ${uploadErr.message}`
          );
        }
        uploadedProofPath = storagePath;
      }

      // Si eligió Stripe, intentar iniciar sesión de Stripe Checkout
      if (paymentMethod === "stripe") {
        const stripeRes = await authFetch("/api/checkout/stripe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            origin: window.location.origin,
            items: items.map((i) => ({
              name: `${i.name} (${i.variant_name})`,
              unit_price: i.unit_price,
              quantity: i.quantity,
            })),
          }),
        });
        const stripeData = await stripeRes.json();
        if (stripeData.configured && stripeData.url) {
          window.location.href = stripeData.url;
          return;
        }
      }

      const res = await authFetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          buyer: {
            full_name: fullName,
            email,
            whatsapp,
          },
          shipping_address: hasPhysicalItems
            ? {
                address_line: addressLine,
                city,
                state: stateRegion,
                notes: postalNotes,
              }
            : null,
          payment_method: paymentMethod,
          payment_reference: paymentRef || null,
          payment_proof_url: uploadedProofPath,
          items: items.map((i) => ({
            item_type: i.item_type,
            product_id: i.product_id,
            variant_id: i.variant_id,
            subscription_plan: i.subscription_plan,
            quantity: i.quantity,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "No se pudo procesar el pedido.");
      }

      setConfirmedOrder(data);
      clearCart();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Ocurrió un error inesperado."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    const waText = encodeURIComponent(
      `Hola equipo ${BRAND_NAME}, acabo de realizar el pedido #${confirmedOrder.orderId.slice(
        0,
        8
      )} por $${confirmedOrder.totalAmount.toFixed(2)} USD. Estado: ${
        confirmedOrder.paymentStatus
      }.`
    );

    return (
      <div className="flex min-h-screen flex-col bg-carbon text-white">
        <Navbar />
        <main className="flex flex-1 items-center justify-center px-4 py-16">
          <div className="w-full max-w-xl rounded-2xl border border-hifit-cyan/40 bg-obsidian p-8 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-hifit-blue/20 border border-hifit-cyan/40 text-hifit-cyan">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <span className="mt-4 inline-block font-mono text-xs uppercase tracking-widest text-hifit-cyan">
              Pedido Registrado • {BRAND_NAME}
            </span>
            <h1 className="mt-2 font-display text-3xl font-bold italic uppercase text-white">
              ¡Gracias por tu compra!
            </h1>
            <p className="mt-2 text-sm text-silver">
              Número de orden:{" "}
              <span className="font-mono font-bold text-white">
                #{confirmedOrder.orderId.slice(0, 8).toUpperCase()}
              </span>
            </p>

            <div className="mt-6 rounded-xl border border-white/10 bg-carbon p-4 text-sm">
              <div className="flex justify-between">
                <span className="text-silver">Total pagado / reportado</span>
                <span className="font-bold text-white">
                  ${Number(confirmedOrder.totalAmount).toFixed(2)} USD
                </span>
              </div>
              <div className="mt-2 flex justify-between">
                <span className="text-silver">Estado del pago</span>
                <span className="font-mono text-xs uppercase text-hifit-cyan">
                  {confirmedOrder.paymentStatus === "paid"
                    ? "Confirmado"
                    : "Pendiente de validación"}
                </span>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <a
                href={`https://wa.me/584120000000?text=${waText}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold uppercase text-white hover:bg-emerald-500"
              >
                <MessageCircle className="h-4 w-4" />
                Soporte por WhatsApp
              </a>
              <Link
                href="/catalogo"
                className="inline-flex flex-1 items-center justify-center rounded-xl border border-white/20 px-5 py-3 text-sm font-bold uppercase text-white hover:border-hifit-cyan"
              >
                Seguir en Catálogo
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-carbon text-white">
      <Navbar />

      <main className="flex-1 py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/catalogo"
            className="inline-flex items-center gap-2 text-sm text-silver hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver al Catálogo
          </Link>

          <h1 className="mt-4 font-display text-3xl font-bold italic uppercase tracking-wide text-white sm:text-4xl">
            Finalizar Compra {BRAND_NAME}
          </h1>

          {authChecked && !userId && (
            <div className="mt-6 flex flex-col justify-between gap-4 rounded-2xl border border-hifit-crimson/50 bg-hifit-crimson/10 p-5 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3 text-sm">
                <Lock className="h-5 w-5 shrink-0 text-hifit-rose" />
                <span>
                  Inicia sesión o regístrate para vincular tu pedido, subir
                  comprobantes y activar tu suscripción.
                </span>
              </div>
              <Link
                href="/login?redirect=/checkout"
                className="inline-flex shrink-0 items-center justify-center rounded-xl bg-hifit-blue px-5 py-2.5 text-xs font-bold uppercase text-white hover:bg-hifit-royal"
              >
                Iniciar Sesión
              </Link>
            </div>
          )}

          {items.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-white/10 bg-obsidian p-10 text-center">
              <p className="font-display text-xl font-bold uppercase text-white">
                Tu carrito está vacío
              </p>
              <Link
                href="/catalogo"
                className="mt-4 inline-flex rounded-xl bg-hifit-blue px-6 py-3 text-sm font-bold uppercase text-white"
              >
                Explorar Catálogo
              </Link>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12"
            >
              {/* Columna Izquierda: Formularios */}
              <div className="space-y-6 lg:col-span-7">
                {/* Datos del comprador */}
                <section className="rounded-2xl border border-white/10 bg-obsidian p-6">
                  <h2 className="font-display text-xl font-bold italic uppercase text-white">
                    1. Datos del Comprador
                  </h2>
                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-mono uppercase text-silver">
                        Nombre completo *
                      </label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Ej. Carlos Mendoza"
                        className="mt-1.5 w-full rounded-xl border border-white/10 bg-carbon px-4 py-2.5 text-sm text-white focus:border-hifit-cyan focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono uppercase text-silver">
                        Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="correo@ejemplo.com"
                        className="mt-1.5 w-full rounded-xl border border-white/10 bg-carbon px-4 py-2.5 text-sm text-white focus:border-hifit-cyan focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono uppercase text-silver">
                        Teléfono / WhatsApp *
                      </label>
                      <input
                        type="tel"
                        required
                        value={whatsapp}
                        onChange={(e) => setWhatsapp(e.target.value)}
                        placeholder="+58 412 000 0000"
                        className="mt-1.5 w-full rounded-xl border border-white/10 bg-carbon px-4 py-2.5 text-sm text-white focus:border-hifit-cyan focus:outline-none"
                      />
                    </div>
                  </div>
                </section>

                {/* Dirección de envío (solo si hay productos físicos) */}
                {hasPhysicalItems && (
                  <section className="rounded-2xl border border-white/10 bg-obsidian p-6">
                    <h2 className="font-display text-xl font-bold italic uppercase text-white">
                      2. Dirección de Envío (Productos Físicos)
                    </h2>
                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-mono uppercase text-silver">
                          Dirección exacta *
                        </label>
                        <input
                          type="text"
                          required
                          value={addressLine}
                          onChange={(e) => setAddressLine(e.target.value)}
                          placeholder="Av. Principal, Edificio, Apto / Casa"
                          className="mt-1.5 w-full rounded-xl border border-white/10 bg-carbon px-4 py-2.5 text-sm text-white focus:border-hifit-cyan focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-mono uppercase text-silver">
                          Ciudad *
                        </label>
                        <input
                          type="text"
                          required
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          className="mt-1.5 w-full rounded-xl border border-white/10 bg-carbon px-4 py-2.5 text-sm text-white focus:border-hifit-cyan focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-mono uppercase text-silver">
                          Estado / País *
                        </label>
                        <input
                          type="text"
                          required
                          value={stateRegion}
                          onChange={(e) => setStateRegion(e.target.value)}
                          className="mt-1.5 w-full rounded-xl border border-white/10 bg-carbon px-4 py-2.5 text-sm text-white focus:border-hifit-cyan focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-mono uppercase text-silver">
                          Referencia / Agencia (MRW, Zoom, Delivery)
                        </label>
                        <input
                          type="text"
                          value={postalNotes}
                          onChange={(e) => setPostalNotes(e.target.value)}
                          className="mt-1.5 w-full rounded-xl border border-white/10 bg-carbon px-4 py-2.5 text-sm text-white focus:border-hifit-cyan focus:outline-none"
                        />
                      </div>
                    </div>
                  </section>
                )}

                {/* Selector de Método de Pago Modular */}
                <section className="rounded-2xl border border-white/10 bg-obsidian p-6">
                  <h2 className="font-display text-xl font-bold italic uppercase text-white">
                    {hasPhysicalItems ? "3." : "2."} Método de Pago
                  </h2>

                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {[
                      {
                        id: "pago_movil" as const,
                        label: "Pago Móvil",
                        icon: Landmark,
                      },
                      {
                        id: "transferencia" as const,
                        label: "Transferencia Bancaria",
                        icon: Landmark,
                      },
                      {
                        id: "zelle" as const,
                        label: "Zelle (USD)",
                        icon: Landmark,
                      },
                      {
                        id: "stripe" as const,
                        label: "Tarjeta Internacional (Stripe)",
                        icon: CreditCard,
                      },
                    ].map((m) => {
                      const Icon = m.icon;
                      const active = paymentMethod === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setPaymentMethod(m.id)}
                          className={`flex items-center gap-3 rounded-xl border p-3.5 text-left text-sm font-semibold transition-all cursor-pointer ${
                            active
                              ? "border-hifit-cyan bg-hifit-blue/20 text-white"
                              : "border-white/10 bg-carbon text-silver hover:border-white/25"
                          }`}
                        >
                          <Icon className="h-4 w-4 shrink-0 text-hifit-cyan" />
                          <span>{m.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {paymentMethod !== "stripe" ? (
                    <div className="mt-5 space-y-4 rounded-xl border border-hifit-royal/30 bg-carbon p-4">
                      <h3 className="font-mono text-xs font-bold uppercase text-hifit-cyan">
                        {PAYMENT_INSTRUCTIONS[paymentMethod].title}
                      </h3>
                      <ul className="space-y-1 text-xs text-silver">
                        {PAYMENT_INSTRUCTIONS[paymentMethod].details.map((d) => (
                          <li key={d}>• {d}</li>
                        ))}
                      </ul>

                      <div>
                        <label className="block text-xs font-mono uppercase text-silver">
                          Número de Referencia
                        </label>
                        <input
                          type="text"
                          value={paymentRef}
                          onChange={(e) => setPaymentRef(e.target.value)}
                          placeholder="Últimos 6–8 dígitos de la operación"
                          className="mt-1.5 w-full rounded-xl border border-white/10 bg-obsidian px-4 py-2.5 text-sm text-white focus:border-hifit-cyan focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-mono uppercase text-silver">
                          Adjuntar Comprobante (imagen o PDF)
                        </label>
                        <label className="mt-1.5 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-hifit-cyan/50 bg-obsidian px-4 py-4 text-xs text-silver hover:border-hifit-cyan hover:text-white">
                          <Upload className="h-4 w-4 text-hifit-cyan" />
                          <span>
                            {proofFile
                              ? proofFile.name
                              : "Seleccionar captura de pago (bucket payment-proofs)"}
                          </span>
                          <input
                            type="file"
                            accept="image/*,application/pdf"
                            className="hidden"
                            onChange={(e) =>
                              setProofFile(e.target.files?.[0] ?? null)
                            }
                          />
                        </label>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-5 rounded-xl border border-hifit-royal/30 bg-carbon p-4 text-xs leading-relaxed text-silver">
                      Procesamiento seguro vía{" "}
                      <span className="font-semibold text-white">
                        Stripe Checkout
                      </span>{" "}
                      para tarjetas Visa, Mastercard y American Express.
                    </div>
                  )}
                </section>
              </div>

              {/* Columna Derecha: Resumen */}
              <div className="lg:col-span-5">
                <div className="sticky top-24 rounded-2xl border border-white/10 bg-obsidian p-6">
                  <h2 className="font-display text-xl font-bold italic uppercase text-white">
                    Resumen del Pedido
                  </h2>

                  <ul className="mt-4 divide-y divide-white/10">
                    {items.map((item) => (
                      <li key={item.key} className="flex justify-between gap-3 py-3 text-sm">
                        <div>
                          <div className="font-semibold text-white">
                            {item.name} × {item.quantity}
                          </div>
                          <div className="text-xs text-silver">
                            {item.variant_name}
                          </div>
                        </div>
                        <div className="font-mono font-semibold text-white">
                          ${(item.unit_price * item.quantity).toFixed(2)}
                        </div>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-4 border-t border-white/10 pt-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-silver">Total a pagar</span>
                      <span className="font-display text-3xl font-bold text-white">
                        ${subtotal.toFixed(2)} USD
                      </span>
                    </div>
                  </div>

                  {errorMsg && (
                    <div className="mt-4 rounded-xl border border-hifit-crimson/50 bg-hifit-crimson/15 p-3 text-xs text-hifit-rose">
                      {errorMsg}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting || !userId}
                    className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-hifit-blue px-6 py-4 text-sm font-bold uppercase tracking-wide text-white shadow-lg shadow-hifit-blue/30 transition-all hover:bg-hifit-royal disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Procesando Pedido...
                      </>
                    ) : (
                      "Confirmar Pedido"
                    )}
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
