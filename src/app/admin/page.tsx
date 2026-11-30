import React, { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import { ClientAdminGate } from "@/components/admin/ClientAdminGate";
import { BRAND_NAME } from "@/lib/constants";

async function AdminGate() {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return <ClientAdminGate />;
  }

  const admin = createAdminClient();
  const { data: profile } = await admin
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.role !== "admin") {
    redirect("/");
  }

  return <AdminDashboardClient />;
}

export default function AdminPage() {
  return (
    <div className="flex min-h-screen flex-col bg-carbon text-white">
      <Navbar />
      <main className="flex-1 py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-hifit-blue/20 border border-hifit-royal/40 text-hifit-cyan">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <span className="font-mono text-xs uppercase tracking-widest text-hifit-cyan">
                Panel Administrativo {BRAND_NAME}
              </span>
              <h1 className="font-display text-3xl font-bold italic uppercase text-white">
                Inventario, Productos y Pagos
              </h1>
            </div>
          </div>

          <Suspense
            fallback={
              <div className="h-96 animate-pulse rounded-2xl border border-white/10 bg-obsidian" />
            }
          >
            <AdminGate />
          </Suspense>
        </div>
      </main>
      <Footer />
    </div>
  );
}
