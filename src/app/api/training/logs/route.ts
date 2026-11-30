import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { Json } from "@/types/database";

interface SaveWorkoutLogBody {
  log_id: string;
  completed_exercises: number;
  total_exercises: number;
  weight_used?: string;
  notes?: string;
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

    const body = (await request.json()) as SaveWorkoutLogBody;
    if (!body.log_id) {
      return NextResponse.json({ error: "Falta log_id" }, { status: 400 });
    }

    const notesPayload: Json = {
      weight_used: body.weight_used || "",
      notes: body.notes || "",
      logged_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from("workout_logs")
      .update({
        completed_exercises: Math.max(0, Math.floor(body.completed_exercises)),
        total_exercises: Math.max(1, Math.floor(body.total_exercises)),
        weights_or_progression_notes: notesPayload,
        completed_at: new Date().toISOString(),
      })
      .eq("id", body.log_id)
      .eq("user_id", user.id)
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ log: data });
  } catch (err) {
    console.error("Error in POST /api/training/logs:", err);
    return NextResponse.json(
      { error: "Error guardando registro en Hoja de Control" },
      { status: 500 }
    );
  }
}
