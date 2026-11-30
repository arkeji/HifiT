"use client";

import { createClient } from "@/lib/supabase/client";

export async function getAuthHeaders(): Promise<Record<string, string>> {
  const supabase = createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (session?.access_token) {
    return { Authorization: `Bearer ${session.access_token}` };
  }
  return {};
}

export async function authFetch(
  input: string,
  init: RequestInit = {}
): Promise<Response> {
  const authHeaders = await getAuthHeaders();
  const headers = new Headers(init.headers);
  Object.entries(authHeaders).forEach(([k, v]) => headers.set(k, v));

  return fetch(input, {
    ...init,
    headers,
  });
}
