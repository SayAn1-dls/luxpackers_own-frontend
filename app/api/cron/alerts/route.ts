import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { env } from "@/lib/env";
import { deliverAlerts } from "@/lib/whatsapp";

// Retries WhatsApp alerts that did not go through the first time.
export async function GET(request: Request) {
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  const wanted = Buffer.from(`Bearer ${env.cronSecret}`);
  if (!env.cronSecret || given.length !== wanted.length || !timingSafeEqual(given, wanted)) {
    return NextResponse.json({ error: "Not allowed." }, { status: 401 });
  }
  return NextResponse.json(await deliverAlerts(50));
}
