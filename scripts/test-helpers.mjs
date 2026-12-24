import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { randomBytes, randomUUID } from "node:crypto";

export const { SUPABASE_URL: URL_, SUPABASE_PUBLISHABLE_KEY: PUBLIC, SUPABASE_SECRET_KEY: SECRET } = process.env;
export const admin = createClient(URL_, SECRET, { auth: { persistSession: false } });
const run = randomUUID().slice(0, 8);
export const address = (name) => `test-${run}-${name}@example.com`;

let failed = 0, passed = 0;
export function check(name, ok, detail = "") {
  if (ok) passed++; else failed++;
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok ? "" : `  ${typeof detail === "string" ? detail : JSON.stringify(detail)}`}`);
}
export function finish() { console.log(`\n${passed} passed, ${failed} failed`); process.exitCode = failed ? 1 : 0; }

const made = [];
/** A throwaway account, with the cookies a browser would hold after signing in. */
export async function person(name, role = "customer") {
  const email = address(name), password = randomBytes(18).toString("base64url") + "a1";
  const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name: `Test ${name}` } });
  if (error) throw error;
  made.push(data.user.id);
  if (role === "admin") { const r = await admin.from("profiles").update({ role }).eq("id", data.user.id); if (r.error) throw r.error; }
  const jar = new Map();
  const db = createServerClient(URL_, PUBLIC, { cookies: { getAll: () => [...jar].map(([name, value]) => ({ name, value })), setAll: (l) => l.forEach((c) => jar.set(c.name, c.value)) } });
  const signed = await db.auth.signInWithPassword({ email, password });
  if (signed.error) throw signed.error;
  return { id: data.user.id, email, db, cookie: () => [...jar].map(([k, v]) => `${k}=${v}`).join("; ") };
}
/** Removes only what this run created: its own accounts and enquiries from its own addresses. */
export async function cleanUp() {
  const { error } = await admin.from("enquiries").delete().like("email", `test-${run}-%`);
  if (error) console.error("clean-up:", error.message);
  for (const id of made) { const r = await admin.auth.admin.deleteUser(id); if (r.error) console.error("clean-up:", r.error.message); }
}

/** Moves real waiting alerts out of reach while a test runs. They come due by themselves in ten minutes if it crashes. */
export async function setAsideRealAlerts() {
  const { data, error } = await admin.from("enquiry_desk").select("enquiry_id, alert_next_at").eq("alert_status", "waiting");
  if (error) throw error;
  const move = (row, at) => admin.from("enquiry_desk").update({ alert_next_at: at }).eq("enquiry_id", row.enquiry_id).then((r) => { if (r.error) throw r.error; });
  const later = new Date(Date.now() + 600_000).toISOString();
  await Promise.all(data.map((row) => move(row, later)));
  return () => Promise.all(data.map((row) => move(row, row.alert_next_at)));
}
