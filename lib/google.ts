import "server-only";
import { createHash } from "node:crypto";
import { env } from "./env";

export const GOOGLE_COOKIE = "lp_google";
export const googleCookie = { path: "/auth/google", httpOnly: true, sameSite: "lax", secure: env.siteUrl.startsWith("https"), maxAge: 600 } as const;

/** True once Google is switched on in Supabase, so the button never leads to a dead end. */
export async function googleReady(): Promise<boolean> {
  if (!env.googleClientId) return false;
  try {
    const res = await fetch(`${env.supabaseUrl}/auth/v1/settings`, {
      headers: { apikey: env.supabasePublishableKey },
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(3000),
    });
    return res.ok && (await res.json()).external?.google === true;
  } catch {
    return false;
  }
}

/**
 * Google's sign-in page. It answers with a signed ID token, so no client secret is needed.
 * Google sees only the hash of the nonce; the original stays in the visitor's cookie, which
 * ties the answer to the browser that asked for it.
 */
export function googleAddress(nonce: string): string {
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id: env.googleClientId,
    redirect_uri: `${env.siteUrl}/auth/google`,
    response_type: "id_token",
    scope: "openid email profile",
    nonce: createHash("sha256").update(nonce).digest("hex"),
    prompt: "select_account",
  }).toString();
  return url.toString();
}
