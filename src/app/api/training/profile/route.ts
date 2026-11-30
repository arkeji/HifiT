import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { DifficultyLevel } from "@/types/database";

interface ClinicalProfileBody {
  level: DifficultyLevel;
  goal: string;
  available_equipment: string[];
  active_injuries: string[];
  medical_conditions: string[];
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "No autenticado" }, { status: 401 });
    }

    const body = (await request.json()) as ClinicalProfileBody;

    const cleanList = (arr: string[]) =>
      Array.from(new Set((arr ?? []).filter((item) => item && item !== "ninguna")));

    const { data, error } = await supabase
      .from("user_clinical_profiles")
      .upsert(
        {
          user_id: user.id,
          level: body.level || "principiante",
          goal: body.goal || "acondicionamiento_integral",
          days_per_week: 4,
          available_equipment: cleanList(body.available_equipment),
          active_injuries: cleanList(body.active_injuries),
          medical_conditions: cleanList(body.medical_conditions),
        },
        { onConflict: "user_id" }
      )
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ profile: data });
  } catch (err) {
    console.error("Error in POST /api/training/profile:", err);
    return NextResponse.json(
      { error: "Error guardando perfil clínico" },
      { status: 500 }
    );
  }
}
