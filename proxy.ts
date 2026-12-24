import { createServerClient } from "@supabase/ssr";
import { clientIp } from "@/lib/client-ip";
import { NextResponse, type NextRequest } from "next/server";

// Keeps the session fresh on private pages only. Public pages never run this,
// so they stay plain cached files however many people are visiting.
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const { auth } = createServerClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
    global: { headers: { "Sb-Forwarded-For": clientIp(request.headers) } },
    cookieOptions: {
      httpOnly: true, sameSite: "lax", path: "/",
      secure: (process.env.SITE_URL ?? "").startsWith("https"),
    },
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        for (const { name, value } of list) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of list) response.cookies.set(name, value, options);
      },
    },
  });
  await auth.getUser();
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = { matcher: ["/account/:path*", "/admin/:path*", "/reset-password"] };
