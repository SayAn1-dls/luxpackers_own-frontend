// Attacks the live database the way someone holding the public key, or a normal account, could.
import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";
import { PUBLIC, URL_, address, admin, check, cleanUp, finish, person } from "./test-helpers.mjs";

const anon = createClient(URL_, PUBLIC, { auth: { persistSession: false } });
const denied = (r) => Boolean(r.error) || !r.data || r.data.length === 0;
const enquiry = (who) => ({ kind: "trip", name: "Test Person", email: address(who), message: "A test enquiry, safe to delete" });
const submit = (p, user, key = randomUUID(), ip = `test-${randomUUID()}`) => admin.rpc("submit_enquiry", { p, p_user: user, p_client_key: key, p_ip_hash: ip });

try {
  const [a, b, boss] = await Promise.all([person("a"), person("b"), person("boss", "admin")]);
  const sent = await submit({ ...enquiry("a"), trip: "best-of-bali" }, a.id);
  check("server can store an enquiry", !sent.error, sent.error?.message);
  const id = sent.data?.[0]?.id;

  const [t, e, p, d, i, f1, f2, w] = await Promise.all([
    anon.from("trips").select("slug"), anon.from("enquiries").select("*"), anon.from("profiles").select("*"), anon.from("enquiry_desk").select("*"),
    anon.from("enquiries").insert({ reference: "X", name: "XX", email: "x@example.com", message: "x" }).select(),
    anon.rpc("submit_enquiry", { p: enquiry("x"), p_user: null, p_client_key: randomUUID(), p_ip_hash: "x" }), anon.rpc("claim_alerts", { p_limit: 5 }),
    anon.from("trips").update({ price_inr: 1 }).eq("slug", "best-of-bali").select(),
  ]);
  check("public key can read published trips", t.data?.length > 0, t.error);
  check("public key cannot read enquiries", denied(e), e.data);
  check("public key cannot read people", denied(p), p.data);
  check("public key cannot read the office desk", denied(d), d.data);
  check("public key cannot insert enquiries directly", Boolean(i.error));
  check("public key cannot call submit_enquiry", Boolean(f1.error));
  check("public key cannot take the alert queue", Boolean(f2.error));
  check("public key cannot change prices", denied(w), w.data);

  const [own, others, people, desk, promote, status, forge, steal, name] = await Promise.all([
    a.db.from("enquiries").select("id").eq("id", id), b.db.from("enquiries").select("id"), b.db.from("profiles").select("id"), a.db.from("enquiry_desk").select("*"),
    a.db.from("profiles").update({ role: "admin" }).eq("id", a.id).select("role"), a.db.from("enquiries").update({ status: "won" }).eq("id", id).select(),
    a.db.from("enquiries").insert({ reference: "Y", name: "YY", email: "y@example.com", message: "y" }).select(),
    b.db.from("saved_trips").insert({ user_id: a.id, trip_id: 1 }).select(), b.db.from("profiles").update({ full_name: "Hacked" }).eq("id", a.id).select("id"),
  ]);
  check("a customer sees their own enquiry", own.data?.length === 1, own.error);
  check("a customer cannot see anyone else's", others.data?.length === 0, others);
  check("a customer sees only their own profile", people.data?.length === 1 && people.data[0].id === b.id, people);
  check("a customer cannot see private notes", desk.data?.length === 0, desk);
  check("a customer cannot make themselves admin", Boolean(promote.error), promote.data);
  check("a customer cannot change enquiry status", denied(status), status.data);
  check("a customer cannot bypass the form", Boolean(forge.error));
  check("a customer cannot save trips for someone else", Boolean(steal.error));
  check("a customer cannot edit someone else's profile", denied(name), name.data);

  const [all, note, change, reprice] = await Promise.all([
    boss.db.from("enquiries").select("id, desk:enquiry_desk(note)").eq("id", id), boss.db.from("enquiry_desk").update({ note: "Called" }).eq("enquiry_id", id).select("note"),
    boss.db.from("enquiries").update({ status: "contacted" }).eq("id", id).select("status"), boss.db.from("enquiries").update({ email: "z@example.com" }).eq("id", id).select(),
  ]);
  check("admin reads every enquiry", all.data?.length === 1, all.error);
  check("admin writes a note", note.data?.[0]?.note === "Called", note.error);
  check("admin changes the status", change.data?.[0]?.status === "contacted", change.error);
  check("admin cannot rewrite what a customer sent", Boolean(reprice.error));

  const key = randomUUID(), ip = `test-${randomUUID()}`;
  const twins = await Promise.all(Array.from({ length: 5 }, () => submit(enquiry("twin"), null, key, ip)));
  check("five identical taps make one enquiry", new Set(twins.map((r) => r.data?.[0]?.id)).size === 1 && twins.filter((r) => r.data?.[0]?.is_new).length === 1, twins.map((r) => r.error?.message));
  const flood = `test-${randomUUID()}`;
  const many = await Promise.all(Array.from({ length: 12 }, () => submit(enquiry("flood"), null, randomUUID(), flood)));
  check("a flood from one address stops at eight", many.filter((r) => !r.error).length === 8 && many.filter((r) => r.error?.message.includes("rate_limited")).length === 4, many.map((r) => r.error?.message ?? "saved"));
} finally { await cleanUp(); }
finish();
