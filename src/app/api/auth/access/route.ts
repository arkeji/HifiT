import { NextResponse } from "next/server";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET() {
  await connection();
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        {
          isAuthenticated: false,
          isAdmin: false,
          hasActiveSubscription: false,
          fullName: null,
          email: null,
        },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    const admin = createAdminClient();
    const [{ data: profile }, { data: subscription }] = await Promise.all([
      admin
        .from("profiles")
        .select("role, full_name")
        .eq("id", user.id)
        .maybeSingle(),
      admin
        .from("subscriptions")
        .select("status, end_date")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);

    const isAdmin = profile?.role === "admin";
    const hasActiveSubscription =
      subscription?.status === "active" || isAdmin;

    return NextResponse.json(
      {
        isAuthenticated: true,
        isAdmin,
        hasActiveSubscription,
        fullName: profile?.full_name ?? null,
        email: user.email ?? null,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("Error in GET /api/auth/access:", err);
    return NextResponse.json(
      {
        isAuthenticated: false,
        isAdmin: false,
        hasActiveSubscription: false,
        fullName: null,
        email: null,
      },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
