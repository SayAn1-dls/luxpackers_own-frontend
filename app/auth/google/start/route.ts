import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { env } from "@/lib/env";
import { GOOGLE_COOKIE, googleAddress, googleCookie, googleReady } from "@/lib/google";
import { safeNext } from "@/lib/safe-next";

export async function GET(request: Request) {
  if (!(await googleReady())) return NextResponse.redirect(`${env.siteUrl}/login?problem=google`);
  const nonce = randomBytes(32).toString("base64url");
  const next = safeNext(new URL(request.url).searchParams.get("next"));
  const response = NextResponse.redirect(googleAddress(nonce));
  response.cookies.set(GOOGLE_COOKIE, JSON.stringify({ nonce, next }), googleCookie);
  response.headers.set("Cache-Control", "no-store");
  return response;
}
