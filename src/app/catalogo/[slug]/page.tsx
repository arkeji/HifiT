import React, { Suspense } from "react";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { fetchProductBySlug } from "@/lib/catalog";
import { ProductDetailClient } from "@/components/catalog/ProductDetailClient";

async function ProductDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await fetchProductBySlug(slug);
  if (!product) {
    notFound();
  }
  return <ProductDetailClient product={product} />;
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-carbon text-white">
      <Navbar />
      <main className="flex-1 py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Suspense
            fallback={
              <div className="h-96 animate-pulse rounded-2xl border border-white/10 bg-obsidian" />
            }
          >
            <ProductDetailContent params={params} />
          </Suspense>
        </div>
      </main>
      <Footer />
    </div>
  );
}
