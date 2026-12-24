import { NextResponse } from "next/server";
import { z } from "zod";
import { sameOrigin } from "@/lib/same-origin";
import { getViewer } from "@/lib/session";
import { userDb } from "@/lib/supabase";

const schema = z.object({ tripId: z.number().int().positive(), saved: z.boolean() }).strict();

export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: "Please sign in to save trips." }, { status: 401 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Unknown trip." }, { status: 422 });
  const { tripId, saved } = parsed.data;
  const table = (await userDb()).from("saved_trips");
  const { error } = saved
    ? await table.upsert({ user_id: viewer.id, trip_id: tripId }, { onConflict: "user_id,trip_id", ignoreDuplicates: true })
    : await table.delete().eq("user_id", viewer.id).eq("trip_id", tripId);
  if (error) return NextResponse.json({ error: "We could not update your saved trips." }, { status: 503 });
  return NextResponse.json({ saved });
}
