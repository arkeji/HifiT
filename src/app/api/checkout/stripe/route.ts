import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

interface StripeItem {
  name: string;
  unit_price: number;
  quantity: number;
}

/**
 * Endpoint modular preparado para Stripe Checkout.
 * Si STRIPE_SECRET_KEY está configurada, crea la Checkout Session oficial vía API REST de Stripe.
 * Si aún no se configura, informa el estado para continuar con la creación de orden controlada.
 */
export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Debes iniciar sesión para iniciar el pago con Stripe." },
        { status: 401 }
      );
    }

    const { items, origin } = (await request.json()) as {
      items: StripeItem[];
      origin?: string;
    };

    const stripeKey = process.env.STRIPE_SECRET_KEY;
    if (!stripeKey) {
      return NextResponse.json({
        configured: false,
        message:
          "Stripe Checkout preparado. Agrega STRIPE_SECRET_KEY en .env.local para redirección en vivo.",
      });
    }

    const baseUrl = origin || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
    const params = new URLSearchParams();
    params.append("mode", "payment");
    params.append("success_url", `${baseUrl}/checkout?stripe=success`);
    params.append("cancel_url", `${baseUrl}/checkout?stripe=cancelled`);
    if (user.email) {
      params.append("customer_email", user.email);
    }

    items.forEach((item, index) => {
      params.append(`line_items[${index}][price_data][currency]`, "usd");
      params.append(`line_items[${index}][price_data][product_data][name]`, item.name);
      params.append(
        `line_items[${index}][price_data][unit_amount]`,
        String(Math.round(item.unit_price * 100))
      );
      params.append(`line_items[${index}][quantity]`, String(item.quantity));
    });

    const stripeRes = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${stripeKey}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: params.toString(),
    });

    const session = await stripeRes.json();
    if (!stripeRes.ok) {
      return NextResponse.json(
        { error: session?.error?.message || "Error creando sesión de Stripe" },
        { status: 400 }
      );
    }

    return NextResponse.json({
      configured: true,
      sessionId: session.id,
      url: session.url,
    });
  } catch (err) {
    console.error("Error in POST /api/checkout/stripe:", err);
    return NextResponse.json(
      { error: "Error interno en Stripe Checkout" },
      { status: 500 }
    );
  }
}
