import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { claimAccount } from "@/lib/claim-account";
import { GOOGLE_COOKIE, googleCookie } from "@/lib/google";
import { safeNext } from "@/lib/safe-next";
import { sameOrigin } from "@/lib/same-origin";
import { setHint } from "@/lib/session";
import { visitorAuth } from "@/lib/supabase";

const refuse = (status: number) => NextResponse.json({ error: "Google sign-in did not finish." }, { status });

export async function POST(request: Request) {
  if (!sameOrigin(request)) return refuse(403);
  const raw = await request.text();
  if (raw.length > 8000) return refuse(413);
  const read = (value: string | undefined) => { try { return JSON.parse(value ?? ""); } catch { return null; } };
  const jar = await cookies();
  const body = z.object({ token: z.string().min(1) }).safeParse(read(raw));
  const started = z.object({ nonce: z.string().min(40), next: z.string() }).safeParse(read(jar.get(GOOGLE_COOKIE)?.value));
  jar.set(GOOGLE_COOKIE, "", { ...googleCookie, maxAge: 0 }); // each attempt works once
  if (!body.success || !started.success) return refuse(400);

  const auth = await visitorAuth();
  const { data, error } = await auth.signInWithIdToken({ provider: "google", token: body.data.token, nonce: started.data.nonce });
  if (error || !data.user) {
    console.error("google sign-in", error?.code, error?.message);
    return refuse(401);
  }
  if (!(await claimAccount(auth, data.user))) return refuse(503);
  await setHint(true);
  return NextResponse.json({ next: safeNext(started.data.next) });
}
