import { createHmac } from "node:crypto";
import { after, NextResponse } from "next/server";
import { clientIp } from "@/lib/client-ip";
import { enquirySchema, fieldErrors } from "@/lib/enquiry";
import { env } from "@/lib/env";
import { sameOrigin } from "@/lib/same-origin";
import { getViewer } from "@/lib/session";
import { serviceDb } from "@/lib/supabase";
import { deliverAlerts } from "@/lib/whatsapp";

const MAX_BYTES = 24_000;

export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "Please send this from our website." }, { status: 403 });
  const raw = await request.text();
  if (raw.length > MAX_BYTES) return NextResponse.json({ error: "That message is too long." }, { status: 413 });

  let body: unknown;
  try { body = JSON.parse(raw); } catch { return NextResponse.json({ error: "We could not read that." }, { status: 400 }); }
  const parsed = enquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please check the highlighted fields.", fields: fieldErrors(parsed.error) }, { status: 422 });
  }
  const { clientKey, website, consent: _consent, ...enquiry } = parsed.data;
  if (website) return NextResponse.json({ reference: "LX-RECEIVED" }, { status: 201 }); // a bot filled the hidden field

  const viewer = await getViewer().catch(() => null);
  const ipHash = createHmac("sha256", env.ipHashSecret).update(clientIp(request.headers)).digest("hex");
  const save = () => serviceDb()
    .rpc("submit_enquiry", { p: enquiry, p_user: viewer?.id ?? null, p_client_key: clientKey, p_ip_hash: ipHash })
    .single<{ id: string; reference: string; is_new: boolean }>();
  let { data, error } = await save();
  // No code means the database was never reached. The client key makes a second try safe: it cannot save twice.
  if (error && !error.code) ({ data, error } = await save());

  if (error || !data) {
    if (error?.message.includes("rate_limited")) {
      return NextResponse.json({ error: "You have sent several enquiries this hour. Please email us instead." }, { status: 429 });
    }
    console.error("enquiry not saved", error?.code, error?.message);
    return NextResponse.json({ error: "We could not save your enquiry. Please try again in a minute." }, { status: 503 });
  }

  // The visitor gets their answer now; the WhatsApp alert goes out afterwards.
  // Not only for new ones: after a retry, "not new" can still mean its alert has never been sent.
  after(() => deliverAlerts().catch((e) => console.error("alerts", e)));
  return NextResponse.json({ reference: data.reference }, { status: 201 });
}
