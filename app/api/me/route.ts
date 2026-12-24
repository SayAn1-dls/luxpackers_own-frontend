import { NextResponse } from "next/server";
import { getViewer, setHint } from "@/lib/session";
import { userDb } from "@/lib/supabase";

export async function GET() {
  const viewer = await getViewer();
  if (!viewer) await setHint(false);
  let saved: number[] = [];
  if (viewer) {
    const { data } = await (await userDb()).from("saved_trips").select("trip_id");
    saved = (data ?? []).map((row) => row.trip_id as number);
  }
  return NextResponse.json(
    viewer
      ? { name: viewer.full_name, email: viewer.email, phone: viewer.phone, admin: viewer.role === "admin", saved }
      : null,
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
