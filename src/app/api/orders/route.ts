import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Json, OrderItemType, PaymentStatus } from "@/types/database";

interface IncomingOrderItem {
  item_type: OrderItemType;
  product_id: string | null;
  variant_id: string | null;
  subscription_plan?: string;
  quantity: number;
}

interface CreateOrderBody {
  buyer: {
    full_name: string;
    email: string;
    whatsapp: string;
  };
  shipping_address?: Json | null;
  payment_method: "stripe" | "pago_movil" | "transferencia" | "zelle";
  payment_reference?: string | null;
  payment_proof_url?: string | null;
  items: IncomingOrderItem[];
}

const AI_SUBSCRIPTION_PRICE = 29.0;

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Debes iniciar sesión para completar tu pedido." },
        { status: 401 }
      );
    }

    const body = (await request.json()) as CreateOrderBody;
    if (!body.items || body.items.length === 0) {
      return NextResponse.json(
        { error: "El carrito no puede estar vacío." },
        { status: 400 }
      );
    }

    const admin = createAdminClient();

    // Asegurar perfil existente
    await admin.from("profiles").upsert(
      {
        id: user.id,
        full_name: body.buyer?.full_name || user.email || "Cliente HIFIT",
      },
      { onConflict: "id" }
    );

    // Calcular precios reales en servidor y validar variantes
    let computedTotal = 0;
    const resolvedLines: Array<{
      item_type: OrderItemType;
      product_id: string | null;
      variant_id: string | null;
      subscription_plan?: string;
      quantity: number;
      unit_price: number;
    }> = [];

    for (const item of body.items) {
      const qty = Math.max(1, Math.floor(Number(item.quantity) || 1));

      if (item.item_type === "subscription") {
        computedTotal += AI_SUBSCRIPTION_PRICE * qty;
        resolvedLines.push({
          item_type: "subscription",
          product_id: null,
          variant_id: null,
          subscription_plan:
            item.subscription_plan || "Entrenador Virtual HIFIT IA — Mensual",
          quantity: qty,
          unit_price: AI_SUBSCRIPTION_PRICE,
        });
        continue;
      }

      if (!item.variant_id) {
        return NextResponse.json(
          { error: "Falta variant_id en un producto del carrito." },
          { status: 400 }
        );
      }

      const { data: variant, error: vErr } = await admin
        .from("product_variants")
        .select("id, product_id, price_modifier, stock_quantity")
        .eq("id", item.variant_id)
        .single();

      if (vErr || !variant) {
        return NextResponse.json(
          { error: "Variante de producto no encontrada." },
          { status: 404 }
        );
      }

      const { data: product, error: pErr } = await admin
        .from("products")
        .select("id, base_price, active")
        .eq("id", variant.product_id)
        .single();

      if (pErr || !product || !product.active) {
        return NextResponse.json(
          { error: "Producto no disponible." },
          { status: 400 }
        );
      }

      const unitPrice = Number(product.base_price) + Number(variant.price_modifier);
      computedTotal += unitPrice * qty;

      resolvedLines.push({
        item_type: "product",
        product_id: product.id,
        variant_id: variant.id,
        quantity: qty,
        unit_price: unitPrice,
      });
    }

    // Descontar inventario atómicamente con RPC decrement_stock
    for (const line of resolvedLines) {
      if (line.item_type === "product" && line.variant_id) {
        const { error: stockErr } = await admin.rpc("decrement_stock", {
          p_variant_id: line.variant_id,
          p_quantity: line.quantity,
        });

        if (stockErr) {
          return NextResponse.json(
            {
              error:
                stockErr.message ||
                "Stock insuficiente para uno de los productos seleccionados.",
            },
            { status: 409 }
          );
        }
      }
    }

    const paymentStatus: PaymentStatus =
      body.payment_method === "stripe" ? "paid" : "pending";

    const shippingPayload: Json = {
      buyer_name: body.buyer.full_name,
      buyer_email: body.buyer.email,
      whatsapp: body.buyer.whatsapp,
      payment_reference: body.payment_reference ?? null,
      address: body.shipping_address ?? null,
    };

    // Crear orden
    const { data: order, error: orderErr } = await admin
      .from("orders")
      .insert({
        user_id: user.id,
        payment_method: body.payment_method,
        payment_status: paymentStatus,
        payment_proof_url: body.payment_proof_url ?? null,
        shipping_address: shippingPayload,
        total_amount: Number(computedTotal.toFixed(2)),
      })
      .select("id, payment_status, total_amount")
      .single();

    if (orderErr || !order) {
      return NextResponse.json(
        { error: "No se pudo registrar la orden." },
        { status: 500 }
      );
    }

    // Crear suscripción si la orden incluye Entrenador Virtual IA
    let createdSubscriptionId: string | null = null;
    const subLine = resolvedLines.find((l) => l.item_type === "subscription");
    if (subLine) {
      const endDate = new Date();
      endDate.setDate(endDate.getDate() + 30);

      const { data: sub } = await admin
        .from("subscriptions")
        .insert({
          user_id: user.id,
          plan_name:
            subLine.subscription_plan || "Entrenador Virtual HIFIT IA — Mensual",
          status: paymentStatus === "paid" ? "active" : "pending",
          start_date: new Date().toISOString(),
          end_date: endDate.toISOString(),
          cycle_number: 1,
          payment_reference: body.payment_reference || order.id,
        })
        .select("id")
        .single();

      createdSubscriptionId = sub?.id ?? null;
    }

    // Insertar order_items
    const itemsToInsert = resolvedLines.map((line) => ({
      order_id: order.id,
      product_id: line.product_id,
      variant_id: line.variant_id,
      subscription_id:
        line.item_type === "subscription" ? createdSubscriptionId : null,
      item_type: line.item_type,
      quantity: line.quantity,
      unit_price: line.unit_price,
    }));

    const { error: itemsErr } = await admin
      .from("order_items")
      .insert(itemsToInsert);

    if (itemsErr) {
      return NextResponse.json(
        { error: "Orden creada, pero falló el registro de líneas." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      orderId: order.id,
      paymentStatus: order.payment_status,
      totalAmount: order.total_amount,
    });
  } catch (err) {
    console.error("Error in POST /api/orders:", err);
    return NextResponse.json(
      { error: "Error interno procesando el pedido." },
      { status: 500 }
    );
  }
}
