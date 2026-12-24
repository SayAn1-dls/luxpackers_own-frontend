import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { env } from "@/lib/env";
import { safeNext } from "@/lib/safe-next";
import { setHint } from "@/lib/session";
import { serviceDb, visitorAuth } from "@/lib/supabase";

// Google sign-in and emailed links both finish here.
export async function GET(request: Request) {
  const url = new URL(request.url);
  const next = safeNext(url.searchParams.get("next"));
  const code = url.searchParams.get("code");
  const failed = NextResponse.redirect(`${env.siteUrl}/login?problem=link`);
  if (!code) return failed;

  const auth = await visitorAuth();
  const { data, error } = await auth.exchangeCodeForSession(code);
  if (error || !data.user) return failed;

  // Email addresses are not verified at sign-up yet, so someone could register another person's
  // address and wait. When the real owner arrives through Google, the old password stops working
  // and every other session on the account is closed.
  const meta = data.user.app_metadata;
  const hasPassword = (data.user.identities ?? []).some((i) => i.provider === "email");
  const viaGoogle = data.user.identities?.some((i) => i.provider === "google");
  if (hasPassword && viaGoogle && !meta.google_confirmed) {
    const { error: lockError } = await serviceDb().auth.admin.updateUserById(data.user.id, {
      password: randomBytes(32).toString("base64url") + "a1",
      app_metadata: { ...meta, google_confirmed: true },
    });
    if (lockError) {
      await auth.signOut();
      return failed;
    }
    await auth.signOut({ scope: "others" });
  }

  await setHint(true);
  return NextResponse.redirect(`${env.siteUrl}${next}`);
}
