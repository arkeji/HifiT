import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { Database, ProductCategory } from "@/types/database";

export type ProductRow = Database["public"]["Tables"]["products"]["Row"];
export type ProductVariantRow = Database["public"]["Tables"]["product_variants"]["Row"];

export interface ProductWithVariants extends ProductRow {
  product_variants: ProductVariantRow[];
}

export const CATEGORY_LABELS: Record<ProductCategory, string> = {
  book: "Libros",
  accessory: "Accesorios",
  apparel: "Ropa Deportiva",
  supplement: "Suplementos",
};

export function isVariantDigital(
  productIsDigital: boolean,
  variantName: string,
  sku: string
): boolean {
  if (productIsDigital) return true;
  const normalized = `${variantName} ${sku}`.toLowerCase();
  return normalized.includes("digital") || normalized.includes("pdf");
}

function getPublicSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // Without credentials (e.g. a misconfigured environment) render an empty
  // catalog instead of throwing and failing the whole build/render.
  if (!url || !anonKey) {
    console.error(
      "Faltan NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY: el catálogo se mostrará vacío."
    );
    return null;
  }

  return createSupabaseClient<Database>(url, anonKey);
}

export async function fetchCatalogProducts(): Promise<ProductWithVariants[]> {
  const supabase = getPublicSupabase();
  if (!supabase) return [];
  const { data: products, error } = await supabase
    .from("products")
    .select("*")
    .eq("active", true)
    .order("created_at", { ascending: true });

  if (error || !products) {
    return [];
  }

  const productIds = products.map((p) => p.id);
  if (productIds.length === 0) return [];

  const { data: variants } = await supabase
    .from("product_variants")
    .select("*")
    .in("product_id", productIds)
    .order("price_modifier", { ascending: true });

  const variantMap = new Map<string, ProductVariantRow[]>();
  for (const v of variants ?? []) {
    const list = variantMap.get(v.product_id) ?? [];
    list.push(v);
    variantMap.set(v.product_id, list);
  }

  return products.map((p) => ({
    ...p,
    product_variants: variantMap.get(p.id) ?? [],
  }));
}

export async function fetchProductBySlug(
  slug: string
): Promise<ProductWithVariants | null> {
  const supabase = getPublicSupabase();
  if (!supabase) return null;
  const { data: product, error } = await supabase
    .from("products")
    .select("*")
    .eq("slug", slug)
    .eq("active", true)
    .maybeSingle();

  if (error || !product) {
    return null;
  }

  const { data: variants } = await supabase
    .from("product_variants")
    .select("*")
    .eq("product_id", product.id)
    .order("price_modifier", { ascending: true });

  return {
    ...product,
    product_variants: variants ?? [],
  };
}
