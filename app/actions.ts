"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { env } from "@/lib/env";
import { safeNext } from "@/lib/safe-next";
import { getViewer, requireAdmin, setHint } from "@/lib/session";
import { userDb, visitorAuth } from "@/lib/supabase";
import { deliverAlerts } from "@/lib/whatsapp";

export type FormState = { error?: string; done?: string };

const email = z.string().trim().toLowerCase().max(254).pipe(z.email("Please enter a valid email address."));
const password = z.string().min(10, "Use at least 10 characters.").max(72, "Use 72 characters or fewer.")
  .regex(/[a-zA-Z]/, "Include at least one letter.").regex(/\d/, "Include at least one number.");
const text = (form: FormData, key: string) => String(form.get(key) ?? "");
const first = (e: z.ZodError) => e.issues[0]?.message ?? "Please check the form.";

export async function signIn(_: FormState, form: FormData): Promise<FormState> {
  const mail = email.safeParse(text(form, "email"));
  if (!mail.success) return { error: first(mail.error) };
  const { error } = await (await visitorAuth()).signInWithPassword({ email: mail.data, password: text(form, "password") });
  if (error) {
    return {
      error: error.status === 429 ? "Too many attempts. Please wait a few minutes."
        : error.code === "email_not_confirmed" ? "Please confirm your email first. Check your inbox for our link."
        : error.code === "invalid_credentials" ? "That email and password do not match."
        : "Sign-in is not available right now. Please try again shortly.",
    };
  }
  await setHint(true);
  redirect(safeNext(text(form, "next")));
}

export async function signUp(_: FormState, form: FormData): Promise<FormState> {
  const parsed = z.object({ name: z.string().trim().min(2, "Please tell us your name.").max(120), email, password })
    .safeParse({ name: text(form, "name"), email: text(form, "email"), password: text(form, "password") });
  if (!parsed.success) return { error: first(parsed.error) };
  const next = safeNext(text(form, "next"));
  const { data, error } = await (await visitorAuth()).signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { full_name: parsed.data.name },
      emailRedirectTo: `${env.siteUrl}/auth/callback?next=${encodeURIComponent(next)}`,
    },
  });
  if (error) {
    return {
      error: error.status === 429 ? "Too many attempts. Please wait a few minutes."
        : error.code === "user_already_exists" ? "You already have an account. Please sign in."
        : error.code === "weak_password" ? "Please choose a stronger password."
        : "We could not create your account. Please try again shortly.",
    };
  }
  if (!data.session) return { done: "Check your inbox. We have sent a link to confirm your email." };
  await setHint(true);
  redirect(next);
}

export async function signInWithGoogle(form: FormData) {
  const next = safeNext(text(form, "next"));
  if (!env.googleReady) redirect("/login?problem=google");
  const { data, error } = await (await visitorAuth()).signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${env.siteUrl}/auth/callback?next=${encodeURIComponent(next)}`,
      queryParams: { prompt: "select_account" },
    },
  });
  if (error || !data.url) redirect("/login?problem=google");
  redirect(data.url);
}

export async function signOut() {
  await (await visitorAuth()).signOut({ scope: "local" });
  await setHint(false);
  redirect("/");
}

export async function requestReset(_: FormState, form: FormData): Promise<FormState> {
  const mail = email.safeParse(text(form, "email"));
  if (!mail.success) return { error: first(mail.error) };
  const { error } = await (await visitorAuth()).resetPasswordForEmail(mail.data, {
    redirectTo: `${env.siteUrl}/auth/callback?next=/reset-password`,
  });
  if (error?.status === 429) return { error: "Please wait a minute before asking again." };
  if (error) console.error("reset email", error.code);
  return { done: "If that address has an account, a reset link is on its way." };
}

export async function setPassword(_: FormState, form: FormData): Promise<FormState> {
  const parsed = password.safeParse(text(form, "password"));
  if (!parsed.success) return { error: first(parsed.error) };
  const auth = await visitorAuth();
  const { error } = await auth.updateUser({ password: parsed.data });
  if (error) {
    return { error: error.code === "same_password" ? "Please choose a password you have not used here before."
      : "This link has expired. Please ask for a new one." };
  }
  await auth.signOut({ scope: "others" });
  redirect("/account");
}

export async function updateProfile(_: FormState, form: FormData): Promise<FormState> {
  const viewer = await getViewer();
  if (!viewer) redirect("/login?next=/account");
  const parsed = z.object({
    full_name: z.string().trim().min(2, "Please tell us your name.").max(120),
    phone: z.string().trim().regex(/^(\+?[\d\s()-]{7,24})?$/, "Please enter a valid phone number."),
  }).safeParse({ full_name: text(form, "name"), phone: text(form, "phone") });
  if (!parsed.success) return { error: first(parsed.error) };
  const { error } = await (await userDb()).from("profiles").update(parsed.data).eq("id", viewer.id);
  if (error) return { error: "We could not save that. Please try again." };
  revalidatePath("/account");
  return { done: "Saved." };
}

export async function updateEnquiry(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = z.object({
    id: z.uuid(), status: z.enum(["new", "contacted", "planning", "won", "closed"]), note: z.string().trim().max(4000),
  }).safeParse({ id: text(form, "id"), status: text(form, "status"), note: text(form, "note") });
  if (!parsed.success) return { error: "Please check the form." };
  const db = await userDb();
  const [a, b] = await Promise.all([
    db.from("enquiries").update({ status: parsed.data.status }).eq("id", parsed.data.id),
    db.from("enquiry_desk").update({ note: parsed.data.note }).eq("enquiry_id", parsed.data.id),
  ]);
  if (a.error || b.error) return { error: "Not saved. Please try again." };
  revalidatePath("/admin");
  return { done: "Saved." };
}

export async function retryAlerts() {
  await requireAdmin();
  await deliverAlerts(50);
  revalidatePath("/admin");
}
