"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Package,
  CreditCard,
  Plus,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Upload,
  Loader2,
  Power,
  Dumbbell,
  Save,
} from "lucide-react";
import type {
  Database,
  DifficultyLevel,
  HifitTechnique,
  PaymentStatus,
  ProductCategory,
} from "@/types/database";
import type { ProductWithVariants } from "@/lib/catalog";
import { CATEGORY_LABELS } from "@/lib/catalog";
import { createClient } from "@/lib/supabase/client";
import { authFetch } from "@/lib/supabase/client-auth";

function buildProductImagePath(productId: string, fileName: string): string {
  const cleanName = fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
  return `${productId}/${Date.now()}-${cleanName}`;
}

interface AdminOrderItem {
  id: string;
  item_type: string;
  quantity: number;
  unit_price: number;
  subscription_id: string | null;
}

interface AdminOrder {
  id: string;
  user_id: string;
  payment_method: string;
  payment_status: PaymentStatus;
  payment_proof_url: string | null;
  signed_proof_url: string | null;
  shipping_address: Record<string, unknown> | null;
  total_amount: number;
  created_at: string;
  items: AdminOrderItem[];
}

export function AdminDashboardClient() {
  const [tab, setTab] = useState<"inventory" | "orders" | "exercises">("inventory");
  const [products, setProducts] = useState<ProductWithVariants[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [exercises, setExercises] = useState<
    Database["public"]["Tables"]["exercises"]["Row"][]
  >([]);
  const [exerciseEdits, setExerciseEdits] = useState<
    Record<
      string,
      {
        video_url: string;
        hifit_technique: HifitTechnique;
        difficulty: DifficultyLevel;
        is_conditioning: boolean;
      }
    >
  >({});
  const [orderFilter, setOrderFilter] = useState<"all" | PaymentStatus>("all");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Nuevo producto
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [newSlug, setNewSlug] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newCategory, setNewCategory] = useState<ProductCategory>("accessory");
  const [newPrice, setNewPrice] = useState("25.00");
  const [newSku, setNewSku] = useState("");
  const [newVariantName, setNewVariantName] = useState("Estándar");
  const [newStock, setNewStock] = useState("20");
  const [newIsPreorder, setNewIsPreorder] = useState(false);
  const [newIsDigital, setNewIsDigital] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [prodRes, ordRes, exRes] = await Promise.all([
        authFetch("/api/admin/products"),
        authFetch("/api/admin/orders"),
        authFetch("/api/admin/exercises"),
      ]);
      if (prodRes.ok) {
        const pData = await prodRes.json();
        setProducts(pData.products ?? []);
      }
      if (ordRes.ok) {
        const oData = await ordRes.json();
        setOrders(oData.orders ?? []);
      }
      if (exRes.ok) {
        const eData = await exRes.json();
        const list = (eData.exercises ?? []) as Database["public"]["Tables"]["exercises"]["Row"][];
        setExercises(list);
        const map: Record<
          string,
          {
            video_url: string;
            hifit_technique: HifitTechnique;
            difficulty: DifficultyLevel;
            is_conditioning: boolean;
          }
        > = {};
        for (const ex of list) {
          map[ex.id] = {
            video_url: ex.video_url ?? "",
            hifit_technique: ex.hifit_technique,
            difficulty: ex.difficulty,
            is_conditioning: ex.is_conditioning,
          };
        }
        setExerciseEdits(map);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleStockUpdate = async (variantId: string, nextStock: number) => {
    setBusyId(variantId);
    await authFetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "update_stock",
        variant_id: variantId,
        stock_quantity: nextStock,
      }),
    });
    await loadData();
    setBusyId(null);
  };

  const handleToggleActive = async (productId: string, active: boolean) => {
    setBusyId(productId);
    await authFetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "toggle_active",
        product_id: productId,
        active: !active,
      }),
    });
    await loadData();
    setBusyId(null);
  };

  const handleUploadProductImage = async (productId: string, file: File) => {
    setBusyId(productId);
    const supabase = createClient();
    const path = buildProductImagePath(productId, file.name);

    const { error } = await supabase.storage
      .from("products")
      .upload(path, file, { upsert: true });

    if (!error) {
      const { data: pub } = supabase.storage.from("products").getPublicUrl(path);
      await authFetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "attach_image",
          product_id: productId,
          image_url: pub.publicUrl,
        }),
      });
      await loadData();
    }
    setBusyId(null);
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyId("create");
    await authFetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "create_product",
        name: newName,
        slug: newSlug || newName.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        description: newDesc,
        category: newCategory,
        base_price: Number(newPrice),
        sku: newSku,
        variant_name: newVariantName,
        stock_quantity: Number(newStock),
        is_preorder: newIsPreorder,
        is_digital: newIsDigital,
      }),
    });
    setShowCreate(false);
    setNewName("");
    setNewSlug("");
    setNewDesc("");
    setNewSku("");
    await loadData();
    setBusyId(null);
  };

  const handleOrderStatus = async (orderId: string, status: PaymentStatus) => {
    setBusyId(orderId);
    await authFetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ order_id: orderId, payment_status: status }),
    });
    await loadData();
    setBusyId(null);
  };

  const handleSaveExercise = async (id: string) => {
    const edit = exerciseEdits[id];
    if (!edit) return;
    setBusyId(id);
    await authFetch("/api/admin/exercises", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...edit }),
    });
    await loadData();
    setBusyId(null);
  };

  const filteredOrders =
    orderFilter === "all"
      ? orders
      : orders.filter((o) => o.payment_status === orderFilter);

  return (
    <div className="space-y-8">
      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex rounded-xl border border-white/10 bg-obsidian p-1">
          <button
            type="button"
            onClick={() => setTab("inventory")}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold uppercase tracking-wider cursor-pointer ${
              tab === "inventory"
                ? "bg-hifit-blue text-white"
                : "text-silver hover:text-white"
            }`}
          >
            <Package className="h-4 w-4" />
            Inventario y Productos ({products.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("orders")}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold uppercase tracking-wider cursor-pointer ${
              tab === "orders"
                ? "bg-hifit-blue text-white"
                : "text-silver hover:text-white"
            }`}
          >
            <CreditCard className="h-4 w-4" />
            Pedidos y Pagos ({orders.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("exercises")}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold uppercase tracking-wider cursor-pointer ${
              tab === "exercises"
                ? "bg-hifit-blue text-white"
                : "text-silver hover:text-white"
            }`}
          >
            <Dumbbell className="h-4 w-4" />
            Biblioteca de Ejercicios ({exercises.length})
          </button>
        </div>

        {tab === "inventory" && (
          <button
            type="button"
            onClick={() => setShowCreate((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-xl bg-hifit-blue px-4 py-2.5 text-xs font-bold uppercase text-white hover:bg-hifit-royal cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Nuevo Producto
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 text-silver">
          <Loader2 className="h-6 w-6 animate-spin text-hifit-cyan" />
        </div>
      ) : tab === "inventory" ? (
        <div className="space-y-6">
          {showCreate && (
            <form
              onSubmit={handleCreateProduct}
              className="rounded-2xl border border-hifit-cyan/40 bg-obsidian p-6 space-y-4"
            >
              <h2 className="font-display text-xl font-bold italic uppercase text-white">
                Crear Nuevo Producto
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <input
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Nombre del producto"
                  className="rounded-xl border border-white/10 bg-carbon px-3.5 py-2.5 text-sm text-white"
                />
                <input
                  value={newSlug}
                  onChange={(e) => setNewSlug(e.target.value)}
                  placeholder="slug-url (opcional)"
                  className="rounded-xl border border-white/10 bg-carbon px-3.5 py-2.5 text-sm text-white"
                />
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as ProductCategory)}
                  className="rounded-xl border border-white/10 bg-carbon px-3.5 py-2.5 text-sm text-white"
                >
                  <option value="book">Libros</option>
                  <option value="accessory">Accesorios</option>
                  <option value="apparel">Ropa Deportiva</option>
                  <option value="supplement">Suplementos</option>
                </select>
                <input
                  required
                  type="number"
                  step="0.01"
                  value={newPrice}
                  onChange={(e) => setNewPrice(e.target.value)}
                  placeholder="Precio base USD"
                  className="rounded-xl border border-white/10 bg-carbon px-3.5 py-2.5 text-sm text-white"
                />
                <input
                  required
                  value={newSku}
                  onChange={(e) => setNewSku(e.target.value)}
                  placeholder="SKU inicial (ej. HIFIT-NEW-01)"
                  className="rounded-xl border border-white/10 bg-carbon px-3.5 py-2.5 text-sm text-white"
                />
                <input
                  required
                  type="number"
                  value={newStock}
                  onChange={(e) => setNewStock(e.target.value)}
                  placeholder="Stock inicial"
                  className="rounded-xl border border-white/10 bg-carbon px-3.5 py-2.5 text-sm text-white"
                />
              </div>
              <input
                value={newVariantName}
                onChange={(e) => setNewVariantName(e.target.value)}
                placeholder="Nombre variante inicial (ej. Talla M / Digital)"
                className="w-full rounded-xl border border-white/10 bg-carbon px-3.5 py-2.5 text-sm text-white"
              />
              <textarea
                required
                rows={2}
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Descripción técnica del producto"
                className="w-full rounded-xl border border-white/10 bg-carbon px-3.5 py-2.5 text-sm text-white"
              />
              <div className="flex flex-wrap items-center gap-6 text-xs text-silver">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newIsDigital}
                    onChange={(e) => setNewIsDigital(e.target.checked)}
                  />
                  Producto Digital (sin envío físico)
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newIsPreorder}
                    onChange={(e) => setNewIsPreorder(e.target.checked)}
                  />
                  Preventa / Próximo Lanzamiento
                </label>
              </div>
              <button
                type="submit"
                disabled={busyId === "create"}
                className="rounded-xl bg-hifit-blue px-5 py-2.5 text-xs font-bold uppercase text-white hover:bg-hifit-royal cursor-pointer"
              >
                Guardar Producto
              </button>
            </form>
          )}

          {/* Tabla de Productos y Variantes */}
          <div className="space-y-4">
            {products.map((product) => (
              <div
                key={product.id}
                className="rounded-2xl border border-white/10 bg-obsidian p-5"
              >
                <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-4 sm:flex-row sm:items-center">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-white/5 px-2 py-0.5 font-mono text-[10px] uppercase text-hifit-cyan">
                        {CATEGORY_LABELS[product.category]}
                      </span>
                      <span
                        className={`rounded px-2 py-0.5 font-mono text-[10px] uppercase ${
                          product.active
                            ? "bg-emerald-500/15 text-emerald-300"
                            : "bg-hifit-crimson/20 text-hifit-rose"
                        }`}
                      >
                        {product.active ? "Activo" : "Inactivo"}
                      </span>
                      {product.is_preorder && (
                        <span className="rounded bg-hifit-crimson/20 px-2 py-0.5 font-mono text-[10px] uppercase text-hifit-rose">
                          Preventa
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1.5 font-display text-lg font-bold italic uppercase text-white">
                      {product.name}
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-carbon px-3 py-1.5 text-xs text-silver hover:border-hifit-cyan hover:text-white">
                      <Upload className="h-3.5 w-3.5 text-hifit-cyan" />
                      Subir Imagen
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleUploadProductImage(product.id, file);
                        }}
                      />
                    </label>

                    <button
                      type="button"
                      disabled={busyId === product.id}
                      onClick={() => handleToggleActive(product.id, product.active)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-carbon px-3 py-1.5 text-xs text-silver hover:border-white/30 hover:text-white cursor-pointer"
                    >
                      <Power className="h-3.5 w-3.5" />
                      {product.active ? "Desactivar" : "Activar"}
                    </button>
                  </div>
                </div>

                {/* Variantes */}
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-white/10 font-mono text-[10px] uppercase text-silver">
                        <th className="py-2 pr-4">SKU</th>
                        <th className="py-2 pr-4">Variante</th>
                        <th className="py-2 pr-4">Precio Final</th>
                        <th className="py-2 pr-4">Stock</th>
                        <th className="py-2 text-right">Ajuste Rápido</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {product.product_variants.map((v) => {
                        const finalPrice =
                          Number(product.base_price) + Number(v.price_modifier);
                        return (
                          <tr key={v.id}>
                            <td className="py-2.5 pr-4 font-mono text-silver">
                              {v.sku}
                            </td>
                            <td className="py-2.5 pr-4 font-medium text-white">
                              {v.name}
                            </td>
                            <td className="py-2.5 pr-4 font-mono text-white">
                              ${finalPrice.toFixed(2)}
                            </td>
                            <td className="py-2.5 pr-4 font-mono">
                              <span
                                className={
                                  v.stock_quantity > 0
                                    ? "text-hifit-cyan"
                                    : "text-hifit-rose"
                                }
                              >
                                {v.stock_quantity}
                              </span>
                            </td>
                            <td className="py-2.5 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={busyId === v.id || v.stock_quantity <= 0}
                                  onClick={() =>
                                    handleStockUpdate(v.id, v.stock_quantity - 1)
                                  }
                                  className="rounded border border-white/15 bg-carbon px-2 py-0.5 text-silver hover:text-white cursor-pointer"
                                >
                                  -1
                                </button>
                                <button
                                  type="button"
                                  disabled={busyId === v.id}
                                  onClick={() =>
                                    handleStockUpdate(v.id, v.stock_quantity + 5)
                                  }
                                  className="rounded border border-white/15 bg-carbon px-2 py-0.5 text-silver hover:text-white cursor-pointer"
                                >
                                  +5
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : tab === "exercises" ? (
        <div className="space-y-4">
          {exercises.map((ex) => {
            const edit = exerciseEdits[ex.id];
            if (!edit) return null;

            return (
              <div
                key={ex.id}
                className="rounded-2xl border border-white/10 bg-obsidian p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="rounded bg-hifit-blue/20 px-2 py-0.5 font-mono text-[10px] uppercase text-hifit-cyan">
                      {ex.muscle_group}
                    </span>
                    <span className="ml-2 font-mono text-[10px] text-silver">
                      {ex.progression_chain
                        ? `${ex.progression_chain} #${ex.progression_order}`
                        : "Sin cadena"}
                    </span>
                    <h3 className="mt-1 font-display text-base font-bold italic uppercase text-white">
                      {ex.name}
                    </h3>
                  </div>

                  <button
                    type="button"
                    disabled={busyId === ex.id}
                    onClick={() => handleSaveExercise(ex.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-hifit-blue px-3.5 py-2 text-xs font-bold uppercase text-white hover:bg-hifit-royal cursor-pointer"
                  >
                    <Save className="h-3.5 w-3.5" />
                    Guardar
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                  <div className="sm:col-span-6">
                    <label className="block font-mono text-[10px] uppercase text-silver">
                      Video URL
                    </label>
                    <input
                      type="url"
                      value={edit.video_url}
                      onChange={(e) =>
                        setExerciseEdits((prev) => ({
                          ...prev,
                          [ex.id]: { ...prev[ex.id], video_url: e.target.value },
                        }))
                      }
                      className="mt-1 w-full rounded-lg border border-white/10 bg-carbon px-3 py-2 text-xs text-white focus:border-hifit-cyan focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <label className="block font-mono text-[10px] uppercase text-silver">
                      Técnica HIFIT
                    </label>
                    <select
                      value={edit.hifit_technique}
                      onChange={(e) =>
                        setExerciseEdits((prev) => ({
                          ...prev,
                          [ex.id]: {
                            ...prev[ex.id],
                            hifit_technique: e.target.value as HifitTechnique,
                          },
                        }))
                      }
                      className="mt-1 w-full rounded-lg border border-white/10 bg-carbon px-3 py-2 text-xs text-white"
                    >
                      {(
                        [
                          "Altres",
                          "Relay",
                          "Raping",
                          "4 All",
                          "Bionic",
                          "Sempli",
                          "Steel",
                          "Standard",
                        ] as const
                      ).map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-3">
                    <label className="block font-mono text-[10px] uppercase text-silver">
                      Dificultad
                    </label>
                    <select
                      value={edit.difficulty}
                      onChange={(e) =>
                        setExerciseEdits((prev) => ({
                          ...prev,
                          [ex.id]: {
                            ...prev[ex.id],
                            difficulty: e.target.value as DifficultyLevel,
                          },
                        }))
                      }
                      className="mt-1 w-full rounded-lg border border-white/10 bg-carbon px-3 py-2 text-xs text-white"
                    >
                      <option value="principiante">principiante</option>
                      <option value="intermedio">intermedio</option>
                      <option value="avanzado">avanzado</option>
                    </select>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Filtros de Órdenes */}
          <div className="flex flex-wrap gap-2">
            {(["all", "pending", "paid", "failed"] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setOrderFilter(status)}
                className={`rounded-lg px-3.5 py-2 font-mono text-xs font-bold uppercase cursor-pointer ${
                  orderFilter === status
                    ? "bg-hifit-blue text-white"
                    : "border border-white/10 bg-obsidian text-silver hover:text-white"
                }`}
              >
                {status === "all" ? "Todas" : status}
              </button>
            ))}
          </div>

          {filteredOrders.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-obsidian p-10 text-center text-sm text-silver">
              No hay órdenes en este estado.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((order) => {
                const buyerName =
                  (order.shipping_address?.buyer_name as string) || "Cliente HIFIT";
                const buyerEmail =
                  (order.shipping_address?.buyer_email as string) || "";
                const ref =
                  (order.shipping_address?.payment_reference as string) || "N/A";

                return (
                  <div
                    key={order.id}
                    className="rounded-2xl border border-white/10 bg-obsidian p-5"
                  >
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold text-white">
                            #{order.id.slice(0, 8).toUpperCase()}
                          </span>
                          <span
                            className={`rounded px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                              order.payment_status === "paid"
                                ? "bg-emerald-500/15 text-emerald-300"
                                : order.payment_status === "failed"
                                ? "bg-hifit-crimson/20 text-hifit-rose"
                                : "bg-amber-500/15 text-amber-300"
                            }`}
                          >
                            {order.payment_status}
                          </span>
                          <span className="font-mono text-[11px] uppercase text-hifit-cyan">
                            {order.payment_method}
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-white">
                          {buyerName}{" "}
                          <span className="text-xs text-silver">
                            {buyerEmail && `(${buyerEmail})`}
                          </span>
                        </p>
                        <p className="mt-0.5 font-mono text-xs text-silver">
                          Ref: {ref} • Ítems: {order.items.length}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <div className="font-display text-2xl font-bold text-white">
                          ${Number(order.total_amount).toFixed(2)}
                        </div>

                        {order.signed_proof_url && (
                          <a
                            href={order.signed_proof_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-hifit-cyan/40 bg-hifit-blue/15 px-3 py-2 text-xs font-semibold text-sky-300 hover:bg-hifit-blue/30"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            Ver Comprobante
                          </a>
                        )}

                        {order.payment_status !== "paid" && (
                          <button
                            type="button"
                            disabled={busyId === order.id}
                            onClick={() => handleOrderStatus(order.id, "paid")}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-bold uppercase text-white hover:bg-emerald-500 cursor-pointer"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Aprobar Pago
                          </button>
                        )}

                        {order.payment_status === "pending" && (
                          <button
                            type="button"
                            disabled={busyId === order.id}
                            onClick={() => handleOrderStatus(order.id, "failed")}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-hifit-crimson/50 bg-hifit-crimson/15 px-3 py-2 text-xs font-bold uppercase text-hifit-rose hover:bg-hifit-crimson/30 cursor-pointer"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Rechazar
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
