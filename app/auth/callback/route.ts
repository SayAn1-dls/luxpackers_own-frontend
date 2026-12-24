import { NextResponse } from "next/server";
import { claimAccount } from "@/lib/claim-account";
import { env } from "@/lib/env";
import { safeNext } from "@/lib/safe-next";
import { setHint } from "@/lib/session";
import { visitorAuth } from "@/lib/supabase";

// Emailed links finish here.
export async function GET(request: Request) {
  const url = new URL(request.url);
  const next = safeNext(url.searchParams.get("next"));
  const code = url.searchParams.get("code");
  const failed = NextResponse.redirect(`${env.siteUrl}/login?problem=link`);
  if (!code) return failed;

  const auth = await visitorAuth();
  const { data, error } = await auth.exchangeCodeForSession(code);
  if (error || !data.user) return failed;

  if (!(await claimAccount(auth, data.user))) return failed;
  await setHint(true);
  return NextResponse.redirect(`${env.siteUrl}${next}`);
}
