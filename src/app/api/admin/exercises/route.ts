import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type { DifficultyLevel, HifitTechnique } from "@/types/database";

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
  const { data, error } = await admin
    .from("exercises")
    .select("*")
    .order("muscle_group", { ascending: true })
    .order("progression_order", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ exercises: data ?? [] });
}

export async function PATCH(request: Request) {
  const adminUser = await requireAdmin();
  if (!adminUser) {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  const body = (await request.json()) as {
    id: string;
    video_url?: string | null;
    hifit_technique?: HifitTechnique;
    difficulty?: DifficultyLevel;
    is_conditioning?: boolean;
  };

  if (!body.id) {
    return NextResponse.json({ error: "Falta id de ejercicio" }, { status: 400 });
  }

  const admin = createAdminClient();
  const { error } = await admin
    .from("exercises")
    .update({
      video_url: body.video_url ?? null,
      hifit_technique: body.hifit_technique,
      difficulty: body.difficulty,
      is_conditioning: body.is_conditioning,
    })
    .eq("id", body.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
