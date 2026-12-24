/** The visitor's address. On Vercel this header is set by the platform and cannot be faked. */
export function clientIp(headers: Headers): string {
  const value = process.env.VERCEL ? headers.get("x-vercel-forwarded-for") : headers.get("x-forwarded-for");
  return value?.split(",")[0].trim() || "127.0.0.1";
}
