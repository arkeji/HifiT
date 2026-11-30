"use client";

import React, { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { LogIn, UserPlus, Loader2 } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { createClient } from "@/lib/supabase/client";
import { BRAND_NAME } from "@/lib/constants";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const explicitRedirect = searchParams.get("redirect");

  const [mode, setMode] = useState<"login" | "register">("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const resolveDestination = async (userId: string) => {
    if (explicitRedirect) return explicitRedirect;

    const supabase = createClient();
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", userId)
      .maybeSingle();

    if (profile?.role === "admin") {
      return "/admin";
    }
    return "/entrenador";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    const supabase = createClient();

    try {
      if (mode === "login") {
        const { data, error: signInErr } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInErr) {
          if (signInErr.message.toLowerCase().includes("invalid login")) {
            throw new Error("Correo o contraseña incorrectos.");
          }
          throw signInErr;
        }

        const target = data.user
          ? await resolveDestination(data.user.id)
          : explicitRedirect || "/";
        router.push(target);
        router.refresh();
      } else {
        const { data, error: signUpErr } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: fullName.trim() },
          },
        });
        if (signUpErr) throw signUpErr;

        if (data.session && data.user) {
          const target = await resolveDestination(data.user.id);
          router.push(target);
          router.refresh();
          return;
        }

        setMessage(
          "Cuenta creada correctamente. Revisa tu correo electrónico para confirmar tu cuenta antes de iniciar sesión."
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error de autenticación");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md rounded-2xl border border-white/10 bg-obsidian p-8">
      <span className="font-mono text-xs uppercase tracking-widest text-hifit-cyan">
        Acceso Oficial {BRAND_NAME}
      </span>
      <h1 className="mt-2 font-display text-3xl font-bold italic uppercase text-white">
        {mode === "login" ? "Iniciar Sesión" : "Crear Cuenta"}
      </h1>

      <div className="mt-5 grid grid-cols-2 gap-2 rounded-xl bg-carbon p-1">
        <button
          type="button"
          onClick={() => {
            setMode("login");
            setError(null);
            setMessage(null);
          }}
          className={`rounded-lg py-2 text-xs font-bold uppercase cursor-pointer ${
            mode === "login" ? "bg-hifit-blue text-white" : "text-silver"
          }`}
        >
          Entrar
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("register");
            setError(null);
            setMessage(null);
          }}
          className={`rounded-lg py-2 text-xs font-bold uppercase cursor-pointer ${
            mode === "register" ? "bg-hifit-blue text-white" : "text-silver"
          }`}
        >
          Registrarme
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        {mode === "register" && (
          <div>
            <label className="block text-xs font-mono uppercase text-silver">
              Nombre completo
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/10 bg-carbon px-4 py-2.5 text-sm text-white focus:border-hifit-cyan focus:outline-none"
            />
          </div>
        )}

        <div>
          <label className="block text-xs font-mono uppercase text-silver">
            Email
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-white/10 bg-carbon px-4 py-2.5 text-sm text-white focus:border-hifit-cyan focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-mono uppercase text-silver">
            Contraseña
          </label>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-white/10 bg-carbon px-4 py-2.5 text-sm text-white focus:border-hifit-cyan focus:outline-none"
          />
        </div>

        {error && (
          <div className="rounded-xl border border-hifit-crimson/50 bg-hifit-crimson/15 p-3 text-xs text-hifit-rose">
            {error}
          </div>
        )}
        {message && (
          <div className="rounded-xl border border-hifit-cyan/40 bg-hifit-blue/15 p-3 text-xs text-sky-300">
            {message}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-hifit-blue px-5 py-3 text-sm font-bold uppercase text-white hover:bg-hifit-royal disabled:opacity-50 cursor-pointer"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : mode === "login" ? (
            <LogIn className="h-4 w-4" />
          ) : (
            <UserPlus className="h-4 w-4" />
          )}
          {mode === "login" ? "Iniciar Sesión" : "Crear Cuenta"}
        </button>
      </form>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col bg-carbon text-white">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <Suspense
          fallback={
            <div className="h-80 w-full max-w-md animate-pulse rounded-2xl border border-white/10 bg-obsidian" />
          }
        >
          <LoginForm />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
