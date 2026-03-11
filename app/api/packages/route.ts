import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/supabase";
import { generatePackages } from "@/lib/claude";
import { buildUserProfile } from "@/lib/profile";
import { getRandomImage } from "@/lib/images";
function generateUUID(): string {
  return crypto.randomUUID();
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const cursor = searchParams.get("cursor");
  const limit = Math.min(parseInt(searchParams.get("limit") || "10"), 50);
  const userId = request.headers.get("x-user-id");

  const supabase = getSupabaseServer();

  let query = supabase
    .from("vacation_packages")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .limit(limit);

  if (cursor) {
    const { data: cursorRow } = await supabase
      .from("vacation_packages")
      .select("created_at")
      .eq("id", cursor)
      .single();

    if (cursorRow) {
      query = query.lt("created_at", cursorRow.created_at);
    }
  }

  const { data: packages, error, count } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const totalCount = count || 0;
  const hasMore = (packages?.length || 0) === limit;
  const nextCursor = packages && packages.length > 0 ? packages[packages.length - 1].id : null;

  // Calculate remaining packages after cursor
  const remainingCount = totalCount - (packages?.length || 0);

  // Trigger background generation if running low
  if (remainingCount <= 25 && userId) {
    generateInBackground(userId).catch(console.error);
  }

  return NextResponse.json({
    packages: packages || [],
    nextCursor,
    hasMore,
    remainingCount,
  });
}

export async function POST(request: NextRequest) {
  const userId = request.headers.get("x-user-id");
  const body = await request.json().catch(() => ({}));
  const batchSize = body.batchSize || 25;

  const supabase = getSupabaseServer();

  // Build profile context if user exists
  const profileContext = userId ? await buildUserProfile(userId) : null;

  console.log(`Generating 3 packages for user ${userId}`);
  const packages = await generatePackages(3, profileContext);
  const batchId = generateUUID();

  const rows = packages.map((pkg) => ({
    id: generateUUID(),
    title: pkg.title,
    description: pkg.description,
    image_path: getRandomImage(),
    total_price: pkg.totalPrice,
    flights: pkg.flights,
    hotels: pkg.hotels,
    activities: pkg.activities,
    batch_id: batchId,
  }));

  const { error } = await supabase.from("vacation_packages").insert(rows);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ count: rows.length, batchId });
}

async function generateInBackground(userId: string) {
  const supabase = getSupabaseServer();
  const profileContext = await buildUserProfile(userId);
  const packages = await generatePackages(25, profileContext);
  const batchId = generateUUID();

  const rows = packages.map((pkg) => ({
    id: generateUUID(),
    title: pkg.title,
    description: pkg.description,
    image_path: getRandomImage(),
    total_price: pkg.totalPrice,
    flights: pkg.flights,
    hotels: pkg.hotels,
    activities: pkg.activities,
    batch_id: batchId,
  }));

  await supabase.from("vacation_packages").insert(rows);
}
