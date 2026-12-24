// Gives one signed-up person access to the enquiry inbox: npm run make-admin -- you@example.com
import { createClient } from "@supabase/supabase-js";

const email = process.argv[2]?.trim().toLowerCase();
if (!email) { console.error("Usage: npm run make-admin -- you@example.com"); process.exit(1); }
const db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });
const { data, error } = await db.from("profiles").update({ role: "admin" }).eq("email", email).select("email");
if (error) throw new Error(error.message);
if (!data.length) { console.error(`No account uses ${email}. Sign up on the website first.`); process.exit(1); }
console.log(`${email} can now open /admin.`);
