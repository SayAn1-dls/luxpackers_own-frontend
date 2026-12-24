import "server-only";
import { env } from "./env";

/** Stops other websites from sending requests on a visitor's behalf. */
export function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  if (origin === new URL(env.siteUrl).origin) return true;
  const preview = process.env.VERCEL_URL; // Vercel's own address for this exact deployment
  return Boolean(preview) && origin === `https://${preview}`;
}
