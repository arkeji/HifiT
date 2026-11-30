import { NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/supabase/auth-server";
import type { DifficultyLevel, HifitTechnique } from "@/types/database";

export async function GET(request: Request) {
  const { isAdmin, admin } = await requireAdminUser(request);
  if (!isAdmin) {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }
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
  const { isAdmin, admin } = await requireAdminUser(request);
  if (!isAdmin) {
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
