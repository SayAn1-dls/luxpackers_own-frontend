// Writes content/catalogue.mjs to the database. Safe to run again: rows are matched by slug.
import { createClient } from "@supabase/supabase-js";
import { destinations, trips } from "../content/catalogue.mjs";

const db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });
const must = ({ data, error }) => { if (error) throw new Error(error.message); return data; };

const saved = must(await db.from("destinations")
  .upsert(destinations.map((d, i) => ({ ...d, position: (i + 1) * 10 })), { onConflict: "slug" }).select("id,slug"));
const ids = Object.fromEntries(saved.map((d) => [d.slug, d.id]));
const rows = must(await db.from("trips").upsert(
  trips.map(({ destination, ...t }, i) => {
    if (!ids[destination]) throw new Error(`Unknown destination ${destination}`);
    if (t.itinerary.length !== t.days) throw new Error(`${t.slug}: ${t.days} days but ${t.itinerary.length} in the plan`);
    return { ...t, destination_id: ids[destination], position: (i + 1) * 10 };
  }), { onConflict: "slug" }).select("id"));
console.log(`${saved.length} destinations and ${rows.length} trips saved.`);
