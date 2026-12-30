import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies, headers } from "next/headers";
import { clientIp } from "./client-ip";
import { env } from "./env";

/** A slow or unreachable database must not keep a visitor waiting until the browser gives up. */
const quickFetch: typeof fetch = (input, init) =>
  fetch(input, { ...init, signal: AbortSignal.any([AbortSignal.timeout(8000), ...(init?.signal ? [init.signal] : [])]) });

const stateless = { auth: { persistSession: false, autoRefreshToken: false } };

/** Published catalogue only. Used while building pages, so it never reads cookies. */
export function publicDb() {
  return createClient(env.supabaseUrl, env.supabasePublishableKey, stateless);
}

/** Skips the access rules. Only for storing enquiries and sending alerts. */
export function serviceDb() {
  return createClient(env.supabaseUrl, env.supabaseSecretKey, { ...stateless, global: { fetch: quickFetch } });
}

async function withCookies(key: string, extraHeaders: Record<string, string> = {}) {
  const jar = await cookies();
  return createServerClient(env.supabaseUrl, key, {
    global: { headers: extraHeaders, fetch: quickFetch },
    cookieOptions: { httpOnly: true, secure: env.siteUrl.startsWith("https"), sameSite: "lax", path: "/" },
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (list) => {
        try {
          for (const { name, value, options } of list) jar.set(name, value, options);
        } catch {
          // Server Components cannot write cookies; proxy.ts refreshes the session for them.
        }
      },
    },
  });
}

/** Reads and writes data as the signed-in visitor; the database's access rules apply. */
export function userDb() {
  return withCookies(env.supabasePublishableKey);
}

/**
 * Sign-in, sign-up and session calls only. The secret key lets Supabase count sign-in attempts per
 * visitor instead of per server. Only `.auth` is returned, so this key can never be used for data.
 */
export async function visitorAuth() {
  const ip = clientIp(await headers());
  return (await withCookies(env.supabaseSecretKey, { "Sb-Forwarded-For": ip })).auth;
}
