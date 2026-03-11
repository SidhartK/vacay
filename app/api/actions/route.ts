import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/supabase";

async function ensureUser(supabase: ReturnType<typeof getSupabaseServer>, userId: string) {
  const { data } = await supabase.from("users").select("id").eq("id", userId).single();
  if (!data) {
    await supabase.from("users").insert({ id: userId });
  }
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { userId, packageId, type, feedback } = body;

  if (!userId || !packageId || !type) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const validTypes = ["interested", "not_interested", "viewed_details", "feedback"];
  if (!validTypes.includes(type)) {
    return NextResponse.json({ error: "Invalid action type" }, { status: 400 });
  }

  const supabase = getSupabaseServer();

  await ensureUser(supabase, userId);

  const { error } = await supabase.from("user_actions").insert({
    user_id: userId,
    package_id: packageId,
    type,
    feedback: feedback || null,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
