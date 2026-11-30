"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { authFetch } from "@/lib/supabase/client-auth";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export function ClientAdminGate() {
  const router = useRouter();
  const [authorized, setAuthorized] = useState<boolean | null>(null);

  useEffect(() => {
    let mounted = true;

    const verify = async () => {
      try {
        const res = await authFetch("/api/auth/access", { cache: "no-store" });
        if (!res.ok) {
          if (mounted) router.replace("/login?redirect=/admin");
          return;
        }
        const data = (await res.json()) as {
          isAuthenticated: boolean;
          isAdmin: boolean;
        };

        if (!mounted) return;
        if (!data.isAuthenticated) {
          router.replace("/login?redirect=/admin");
          return;
        }
        if (!data.isAdmin) {
          router.replace("/");
          return;
        }
        setAuthorized(true);
      } catch {
        if (mounted) router.replace("/login?redirect=/admin");
      }
    };

    void verify();
    return () => {
      mounted = false;
    };
  }, [router]);

  if (!authorized) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-silver">
        <Loader2 className="h-8 w-8 animate-spin text-hifit-cyan" />
        <p className="mt-3 font-mono text-xs uppercase tracking-wider">
          Verificando credenciales de administrador...
        </p>
      </div>
    );
  }

  return <AdminDashboardClient />;
}
