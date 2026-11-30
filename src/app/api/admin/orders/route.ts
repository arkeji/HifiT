import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type { PaymentStatus } from "@/types/database";

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const admin = createAdminClient();
  const { data: profile } = await admin
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.role !== "admin") return null;
  return user;
}

export async function GET() {
  const adminUser = await requireAdmin();
  if (!adminUser) {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  const admin = createAdminClient();
  const { data: orders, error } = await admin
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const orderIds = (orders ?? []).map((o) => o.id);
  const { data: items } =
    orderIds.length > 0
      ? await admin.from("order_items").select("*").in("order_id", orderIds)
      : { data: [] };

  const enrichedOrders = await Promise.all(
    (orders ?? []).map(async (order) => {
      let signedProofUrl: string | null = null;
      if (order.payment_proof_url) {
        const { data: signed } = await admin.storage
          .from("payment-proofs")
          .createSignedUrl(order.payment_proof_url, 60 * 30);
        signedProofUrl = signed?.signedUrl ?? null;
      }

      return {
        ...order,
        signed_proof_url: signedProofUrl,
        items: (items ?? []).filter((i) => i.order_id === order.id),
      };
    })
  );

  return NextResponse.json({ orders: enrichedOrders });
}

export async function PATCH(request: Request) {
  const adminUser = await requireAdmin();
  if (!adminUser) {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  const { order_id, payment_status } = (await request.json()) as {
    order_id: string;
    payment_status: PaymentStatus;
  };

  const admin = createAdminClient();

  const { error: updateErr } = await admin
    .from("orders")
    .update({ payment_status })
    .eq("id", order_id);

  if (updateErr) {
    return NextResponse.json({ error: updateErr.message }, { status: 400 });
  }

  // Si se aprueba el pago, activar automáticamente cualquier suscripción asociada
  if (payment_status === "paid") {
    const { data: orderItems } = await admin
      .from("order_items")
      .select("subscription_id")
      .eq("order_id", order_id)
      .not("subscription_id", "is", null);

    const subIds = (orderItems ?? [])
      .map((i) => i.subscription_id)
      .filter((id): id is string => Boolean(id));

    if (subIds.length > 0) {
      await admin
        .from("subscriptions")
        .update({ status: "active" })
        .in("id", subIds);
    }
  }

  return NextResponse.json({ ok: true });
}
