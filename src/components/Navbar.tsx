"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Menu,
  X,
  Sparkles,
  LogIn,
  LogOut,
  ShoppingCart,
  ShieldCheck,
  User,
} from "lucide-react";
import { HifitLogo } from "@/components/HifitLogo";
import { useCart } from "@/context/CartContext";
import { createClient } from "@/lib/supabase/client";
import { authFetch } from "@/lib/supabase/client-auth";

const NAV_LINKS = [
  { label: "El Sistema", href: "/#el-sistema" },
  { label: "Para Quién", href: "/#para-quien" },
  { label: "Curiosidades & Blog", href: "/#curiosidades-blog" },
  { label: "Catálogo", href: "/catalogo" },
];

interface AccessState {
  isAuthenticated: boolean;
  isAdmin: boolean;
  hasActiveSubscription: boolean;
  displayName: string;
}

export function Navbar() {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [access, setAccess] = useState<AccessState>({
    isAuthenticated: false,
    isAdmin: false,
    hasActiveSubscription: false,
    displayName: "",
  });
  const { totalItems, openCart } = useCart();

  useEffect(() => {
    const supabase = createClient();
    let mounted = true;

    const refreshAccess = async () => {
      try {
        const res = await authFetch("/api/auth/access", { cache: "no-store" });
        if (!res.ok || !mounted) return;
        const data = (await res.json()) as {
          isAuthenticated: boolean;
          isAdmin: boolean;
          hasActiveSubscription: boolean;
          fullName: string | null;
          email: string | null;
        };

        if (!mounted) return;
        setAccess({
          isAuthenticated: data.isAuthenticated,
          isAdmin: data.isAdmin,
          hasActiveSubscription: data.hasActiveSubscription,
          displayName: data.fullName?.trim() || data.email || "Miembro HIFIT",
        });
      } catch {
        // Ignore transient network errors
      }
    };

    void refreshAccess();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      void refreshAccess();
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    setAccess({
      isAuthenticated: false,
      isAdmin: false,
      hasActiveSubscription: false,
      displayName: "",
    });
    setMobileOpen(false);
    router.push("/");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-carbon/85 backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center focus:outline-none">
          <HifitLogo size="sm" />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Navegación principal">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-silver transition-colors hover:text-white"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Desktop CTAs + Cart */}
        <div className="hidden md:flex items-center gap-3">
          <button
            type="button"
            onClick={openCart}
            aria-label="Abrir carrito"
            className="relative inline-flex items-center justify-center rounded-lg border border-white/15 bg-obsidian p-2.5 text-white transition-colors hover:border-hifit-cyan cursor-pointer"
          >
            <ShoppingCart className="h-4 w-4" />
            {totalItems > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-hifit-crimson px-1 font-mono text-[10px] font-bold text-white">
                {totalItems}
              </span>
            )}
          </button>

          {access.isAuthenticated ? (
            <div className="flex items-center gap-2">
              {access.isAdmin && (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-hifit-crimson/70 bg-hifit-crimson/15 px-3 py-2 text-xs font-bold uppercase text-white transition-colors hover:bg-hifit-crimson"
                >
                  <ShieldCheck className="h-4 w-4 text-hifit-rose" />
                  Panel Admin
                </Link>
              )}

              <div className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-obsidian px-3 py-2 text-xs font-medium text-white max-w-[160px]">
                <User className="h-3.5 w-3.5 shrink-0 text-hifit-cyan" />
                <span className="truncate">{access.displayName}</span>
              </div>

              <button
                type="button"
                onClick={handleSignOut}
                title="Cerrar Sesión"
                aria-label="Cerrar Sesión"
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold text-silver transition-colors hover:border-hifit-crimson hover:text-hifit-rose cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                Salir
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-lg border border-hifit-royal px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-hifit-blue/15 hover:border-hifit-cyan"
            >
              <LogIn className="h-4 w-4 text-hifit-cyan" />
              Iniciar Sesión
            </Link>
          )}

          <Link
            href="/entrenador"
            className="inline-flex items-center gap-2 rounded-lg bg-hifit-blue px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-hifit-blue/30 transition-all hover:bg-hifit-royal"
          >
            <Sparkles className="h-4 w-4" />
            Entrenador IA
          </Link>
        </div>

        {/* Mobile Actions */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={openCart}
            aria-label="Abrir carrito"
            className="relative inline-flex items-center justify-center rounded-lg border border-white/10 p-2 text-white cursor-pointer"
          >
            <ShoppingCart className="h-5 w-5" />
            {totalItems > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-hifit-crimson px-1 font-mono text-[10px] font-bold text-white">
                {totalItems}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-lg border border-white/10 p-2 text-silver hover:text-white"
            aria-label={mobileOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-obsidian px-4 pb-6 pt-4 md:hidden">
          <nav className="flex flex-col gap-3">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-silver transition-colors hover:bg-white/5 hover:text-white"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="mt-4 flex flex-col gap-2.5 border-t border-white/10 pt-4">
            {access.isAuthenticated ? (
              <>
                <div className="flex items-center gap-2 rounded-lg bg-carbon px-3 py-2 text-xs text-white">
                  <User className="h-4 w-4 text-hifit-cyan" />
                  <span className="truncate font-semibold">{access.displayName}</span>
                </div>
                {access.isAdmin && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-hifit-crimson/70 bg-hifit-crimson/15 px-4 py-2.5 text-sm font-bold uppercase text-white"
                  >
                    <ShieldCheck className="h-4 w-4 text-hifit-rose" />
                    Panel Admin
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-hifit-crimson/50 px-4 py-2.5 text-sm font-semibold text-hifit-rose cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  Cerrar Sesión
                </button>
              </>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-hifit-royal px-4 py-2.5 text-sm font-semibold text-white"
              >
                <LogIn className="h-4 w-4 text-hifit-cyan" />
                Iniciar Sesión
              </Link>
            )}

            <Link
              href="/entrenador"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-hifit-blue px-4 py-2.5 text-sm font-semibold text-white"
            >
              <Sparkles className="h-4 w-4" />
              Entrenador IA
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
