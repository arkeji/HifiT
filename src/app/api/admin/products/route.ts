import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type { ProductCategory } from "@/types/database";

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
  const { data: products, error } = await admin
    .from("products")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const { data: variants } = await admin
    .from("product_variants")
    .select("*")
    .order("sku", { ascending: true });

  const variantMap = new Map<string, typeof variants>();
  for (const v of variants ?? []) {
    const list = variantMap.get(v.product_id) ?? [];
    list.push(v);
    variantMap.set(v.product_id, list);
  }

  return NextResponse.json({
    products: (products ?? []).map((p) => ({
      ...p,
      product_variants: variantMap.get(p.id) ?? [],
    })),
  });
}

export async function POST(request: Request) {
  const adminUser = await requireAdmin();
  if (!adminUser) {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  const body = await request.json();
  const admin = createAdminClient();

  if (body.action === "update_stock") {
    const { variant_id, stock_quantity } = body as {
      variant_id: string;
      stock_quantity: number;
    };
    const { error } = await admin
      .from("product_variants")
      .update({ stock_quantity: Math.max(0, Math.floor(stock_quantity)) })
      .eq("id", variant_id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json({ ok: true });
  }

  if (body.action === "toggle_active") {
    const { product_id, active } = body as { product_id: string; active: boolean };
    const { error } = await admin
      .from("products")
      .update({ active })
      .eq("id", product_id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json({ ok: true });
  }

  if (body.action === "attach_image") {
    const { product_id, image_url } = body as {
      product_id: string;
      image_url: string;
    };
    const { data: prod } = await admin
      .from("products")
      .select("images")
      .eq("id", product_id)
      .single();

    const nextImages = [image_url, ...(prod?.images ?? [])];
    const { error } = await admin
      .from("products")
      .update({ images: nextImages })
      .eq("id", product_id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json({ ok: true });
  }

  if (body.action === "create_product") {
    const {
      name,
      slug,
      description,
      category,
      base_price,
      is_digital,
      is_preorder,
      images,
      variant_name,
      sku,
      stock_quantity,
    } = body as {
      name: string;
      slug: string;
      description: string;
      category: ProductCategory;
      base_price: number;
      is_digital: boolean;
      is_preorder: boolean;
      images?: string[];
      variant_name: string;
      sku: string;
      stock_quantity: number;
    };

    const { data: product, error: pErr } = await admin
      .from("products")
      .insert({
        name,
        slug,
        description,
        category,
        base_price: Number(base_price),
        is_digital: Boolean(is_digital),
        is_preorder: Boolean(is_preorder),
        images: images ?? [],
        active: true,
      })
      .select("id")
      .single();

    if (pErr || !product) {
      return NextResponse.json(
        { error: pErr?.message || "Error creando producto" },
        { status: 400 }
      );
    }

    const { error: vErr } = await admin.from("product_variants").insert({
      product_id: product.id,
      sku,
      name: variant_name || "Estándar",
      price_modifier: 0,
      stock_quantity: Math.max(0, Math.floor(stock_quantity || 0)),
    });

    if (vErr) {
      return NextResponse.json({ error: vErr.message }, { status: 400 });
    }

    return NextResponse.json({ ok: true, productId: product.id });
  }

  return NextResponse.json({ error: "Acción no válida" }, { status: 400 });
}
