import "server-only";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { env } from "./env";
import { userDb, visitorAuth } from "./supabase";

// Tells the header "someone is signed in" without exposing the session itself.
export const HINT_COOKIE = "lp_signed_in";

export async function setHint(on: boolean) {
  const jar = await cookies();
  if (on) jar.set(HINT_COOKIE, "1", { path: "/", sameSite: "lax", secure: env.siteUrl.startsWith("https"), maxAge: 60 * 60 * 24 * 365 });
  else jar.delete(HINT_COOKIE);
}

export type Viewer = {
  id: string; email: string; full_name: string; phone: string;
  avatar_url: string | null; role: "customer" | "admin";
};

export async function getViewer(): Promise<Viewer | null> {
  const jar = await cookies();
  if (!jar.getAll().some((c) => c.name.startsWith("sb-"))) return null;
  const { data } = await (await visitorAuth()).getUser();
  if (!data.user) return null;
  const db = await userDb();
  const { data: profile } = await db
    .from("profiles").select("id,email,full_name,phone,avatar_url,role").eq("id", data.user.id).maybeSingle();
  return profile as Viewer | null;
}

export async function requireViewer(next: string): Promise<Viewer> {
  const viewer = await getViewer();
  if (!viewer) redirect(`/login?next=${encodeURIComponent(next)}`);
  return viewer;
}

export async function requireAdmin(): Promise<Viewer> {
  const viewer = await requireViewer("/admin");
  if (viewer.role !== "admin") notFound();
  return viewer;
}
