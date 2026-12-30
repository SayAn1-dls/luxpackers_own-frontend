import { NextResponse } from "next/server";
import { serviceDb } from "@/lib/supabase";

export const dynamic = "force-dynamic";

/** For uptime monitors: is the site up, and can it reach its database? Says nothing else on purpose. */
export async function GET() {
  const { error } = await serviceDb().from("trips").select("id").limit(1);
  if (error) console.error("health", error.code, error.message);
  return NextResponse.json({ ok: !error }, { status: error ? 503 : 200, headers: { "Cache-Control": "public, max-age=0, s-maxage=15" } });
}
