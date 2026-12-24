import "server-only";
import { env } from "./env";

/** True once Google is switched on in Supabase, so the button never leads to a dead end. */
export async function googleReady(): Promise<boolean> {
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
