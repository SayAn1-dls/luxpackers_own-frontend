import "server-only";
import { randomBytes } from "node:crypto";
import type { User } from "@supabase/supabase-js";
import { serviceDb, type visitorAuth } from "./supabase";

/**
 * Email addresses are not verified at sign-up yet, so someone could register another person's
 * address and wait. When the real owner arrives through Google, the old password stops working
 * and every other session on the account is closed. Returns false if that could not be done.
 */
export async function claimAccount(auth: Awaited<ReturnType<typeof visitorAuth>>, user: User): Promise<boolean> {
  const has = (provider: string) => (user.identities ?? []).some((i) => i.provider === provider);
  if (!has("email") || !has("google") || user.app_metadata.google_confirmed) return true;
  const { error } = await serviceDb().auth.admin.updateUserById(user.id, {
    password: randomBytes(32).toString("base64url") + "a1",
    app_metadata: { ...user.app_metadata, google_confirmed: true },
  });
  if (error) {
    await auth.signOut();
    return false;
  }
  await auth.signOut({ scope: "others" });
  return true;
}
