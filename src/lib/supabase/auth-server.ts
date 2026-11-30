import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type { User } from "@supabase/supabase-js";

export interface AuthServerResult {
  user: User | null;
  admin: ReturnType<typeof createAdminClient>;
}

/**
 * Obtiene el usuario autenticado priorizando el header Authorization: Bearer <token>
 * (cuando la sesión vive en localStorage en el navegador) y usando las cookies SSR
 * como respaldo.
 */
export async function getAuthenticatedUser(
  request?: Request
): Promise<AuthServerResult> {
  const admin = createAdminClient();

  if (request) {
    const authHeader =
      request.headers.get("authorization") ||
      request.headers.get("Authorization");
    if (authHeader && authHeader.toLowerCase().startsWith("bearer ")) {
      const token = authHeader.slice(7).trim();
      if (token) {
        const {
          data: { user },
          error,
        } = await admin.auth.getUser(token);
        if (!error && user) {
          return { user, admin };
        }
      }
    }
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return { user: user ?? null, admin };
}

export async function requireAdminUser(
  request?: Request
): Promise<AuthServerResult & { isAdmin: boolean }> {
  const { user, admin } = await getAuthenticatedUser(request);
  if (!user) {
    return { user: null, admin, isAdmin: false };
  }

  const { data: profile } = await admin
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  return {
    user,
    admin,
    isAdmin: profile?.role === "admin",
  };
}
