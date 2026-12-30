// Runs the built site on its own port with a stand-in for WhatsApp and walks through it as real visitors would.
import { spawn } from "node:child_process";
import { createHash, randomUUID } from "node:crypto";
import { createServer } from "node:http";
import { address, admin, check, cleanUp, finish, person, setAsideRealAlerts } from "./test-helpers.mjs";

const PORT = 3100, MOCK = 3199, site = `http://localhost:${PORT}`;
const messages = [];
let refuse = false, unapproved = false, expired = false;
const mock = createServer((req, res) => {
  let body = "";
  req.on("data", (c) => (body += c)).on("end", () => {
    if (expired) { res.writeHead(401, { "Content-Type": "application/json" }); return res.end('{"error":{"message":"Authentication Error","code":190}}'); }
    if (refuse) { res.writeHead(500, { "Content-Type": "application/json" }); return res.end('{"error":{"message":"busy"}}'); }
    if (unapproved && JSON.parse(body).type === "template") { res.writeHead(404, { "Content-Type": "application/json" }); return res.end('{"error":{"message":"no such template","code":132001}}'); }
    messages.push({ auth: req.headers.authorization, body: JSON.parse(body) });
    res.writeHead(200, { "Content-Type": "application/json" }).end('{"messages":[{"id":"x"}]}');
  });
}).listen(MOCK);
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(PORT)], {
  env: { ...process.env, SITE_URL: site, WHATSAPP_API_BASE: `http://localhost:${MOCK}`, WHATSAPP_TOKEN: "test-token", WHATSAPP_PHONE_NUMBER_ID: "1", WHATSAPP_OWNER_NUMBER: "+910000000000", WHATSAPP_PLAIN_TEXT: "on" },
  stdio: ["ignore", "ignore", "inherit"],
});
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (test, ms = 15000) => { for (const end = Date.now() + ms; Date.now() < end; await wait(250)) if (await test()) return true; return false; };
const get = (path, cookie, init = {}) => fetch(site + path, { redirect: "manual", ...init, headers: { ...(cookie && { cookie }), ...init.headers } });
const ip = () => `198.51.100.${Math.floor(Math.random() * 250)}-${randomUUID()}`;
const post = (path, body, { cookie, origin = site, from = ip() } = {}) => fetch(site + path, {
  method: "POST", body: typeof body === "string" ? body : JSON.stringify(body),
  headers: { "Content-Type": "application/json", ...(origin && { origin }), ...(cookie && { cookie }), "x-forwarded-for": from },
});
const form = (who, more = {}) => ({ clientKey: randomUUID(), kind: "trip", name: "Test Visitor", email: address(who), phone: "+91 90000 00000", trip: "best-of-bali", travellers: 2, details: { tripType: "Couple", days: "6", occasion: "Anniversary", budget: "1,20,000", departureCity: "Kolkata", arrivalCity: "Denpasar" }, message: "A test enquiry\nwith two lines", consent: true, ...more });
const deskOf = async (reference) => (await admin.from("enquiries").select("user_id, trip:trips(slug), desk:enquiry_desk(alert_status,alert_error)").eq("reference", reference).single()).data;

const putBack = await setAsideRealAlerts();
try {
  if (!(await until(() => fetch(site).then((r) => r.ok, () => false), 25000))) throw new Error("The site did not start. Run `npm run build` first.");
  const [customer, boss] = await Promise.all([person("customer"), person("boss", "admin")]);

  const map = await (await get("/sitemap.xml")).text();
  const paths = [...map.matchAll(/<loc>[^<]*?:\d+([^<]*)<\/loc>/g)].map((m) => m[1] || "/").concat("/login", "/register", "/forgot-password", "/privacy-policy", "/terms-and-conditions", "/refund-policy", "/report-an-issue", "/photo-credits");
  const links = new Set(), pictures = new Set(), broken = [], numbers = [];
  const owner = (process.env.WHATSAPP_OWNER_NUMBER ?? "").replace(/\D/g, "").slice(-10);
  await Promise.all(paths.map(async (p) => {
    const r = await get(p); if (r.status !== 200) return broken.push(`${p} ${r.status}`);
    const html = await r.text();
    if (/tel:|wa\.me|\+91/.test(html) || (owner && html.replace(/[\s-]/g, "").includes(owner))) numbers.push(p);
    for (const [, h] of html.matchAll(/href="(\/[^"#?]*)/g)) if (!h.startsWith("/_next")) links.add(h);
    for (const [, s] of html.matchAll(/src="(\/(?:photos|brand)[^"]*)/g)) pictures.add(s);
  }));
  check(`all ${paths.length} public pages open`, broken.length === 0, broken);
  check("no public page shows a phone number", numbers.length === 0, numbers);
  const dead = (await Promise.all([...links, ...pictures].map(async (l) => [l, (await get(l)).status]))).filter(([, s]) => s >= 400);
  check(`all ${links.size} links and ${pictures.size} pictures work`, dead.length === 0, dead);
  const [old, lost, home] = await Promise.all([get("/countries/bali/LXPBI-I02"), get("/no-such-page"), get("/")]);
  check("old luxpackers.com addresses still work", old.status === 308 && old.headers.get("location")?.endsWith("/destinations/bali"), old.status);
  check("unknown pages answer 404", lost.status === 404, lost.status);
  check("security headers are present", /frame-ancestors 'none'/.test(home.headers.get("content-security-policy") ?? "") && home.headers.get("x-content-type-options") === "nosniff" && !home.headers.get("x-powered-by"));

  const guest = await post("/api/enquiries", form("guest"));
  const { reference } = await guest.json();
  check("a guest can send an enquiry", guest.status === 201 && /^LX-[0-9A-F]{8}$/.test(reference), guest.status);
  check("the owner gets a WhatsApp alert", await until(() => messages.length === 1), messages.length);
  const values = messages[0]?.body.template.components[0].parameters.map((x) => x.text) ?? [];
  check("the alert has name, email, number, trip and message", values[1] === "Test Visitor" && values[2] === address("guest") && values[3].includes("90000") && values[4] === "Best of Bali" && ["How many pax: 2", "No. of days: 6", "Trip type: Couple", "Special event: Anniversary", "₹1,20,000 per person", "From Kolkata, arriving Denpasar", "Notes: A test enquiry with two lines"].every((x) => values[5].includes(x)), values);
  check("the alert is marked sent", await until(async () => (await deskOf(reference)).desk.alert_status === "sent"));

  const mine = await post("/api/enquiries", form("customer", { trip: "", destination: "Oman" }), { cookie: customer.cookie() });
  const mineRef = (await mine.json()).reference;
  check("a signed-in enquiry belongs to that account", (await deskOf(mineRef)).user_id === customer.id);

  unapproved = true;
  await post("/api/enquiries", form("early"));
  check("before the template is approved, the alert goes as a plain message", await until(() => messages.some((m) => m.body.type === "text" && m.body.text.body.includes("Test Visitor") && m.body.text.body.includes(address("early")) && m.body.text.body.includes("• Trip type: Couple"))));
  unapproved = false;

  refuse = true;
  const during = await post("/api/enquiries", form("outage"));
  const outageRef = (await during.json()).reference;
  check("an enquiry is safe when WhatsApp is down", during.status === 201);
  check("the failed alert stays queued with its reason", await until(async () => { const d = (await deskOf(outageRef)).desk; return d.alert_status === "waiting" && d.alert_error.includes("busy"); }));
  refuse = false;
  await admin.from("enquiry_desk").update({ alert_next_at: new Date(0).toISOString() }).eq("enquiry_id", (await admin.from("enquiries").select("id").eq("reference", outageRef).single()).data.id);
  const [noKey, cron] = [await get("/api/cron/alerts"), await get("/api/cron/alerts", "", { headers: { authorization: `Bearer ${process.env.CRON_SECRET}` } })];
  check("the retry job needs its key", noKey.status === 401 && cron.status === 200, [noKey.status, cron.status]);
  check("the retry job delivers it", (await deskOf(outageRef)).desk.alert_status === "sent");

  const lastTry = async (who) => {
    const { reference: ref } = await (await post("/api/enquiries", form(who))).json();
    await until(async () => (await deskOf(ref)).desk.alert_error);
    const { id } = (await admin.from("enquiries").select("id").eq("reference", ref).single()).data;
    await admin.from("enquiry_desk").update({ alert_attempts: 7, alert_next_at: new Date(0).toISOString() }).eq("enquiry_id", id);
    await get("/api/cron/alerts", "", { headers: { authorization: `Bearer ${process.env.CRON_SECRET}` } });
    return (await deskOf(ref)).desk.alert_status;
  };
  expired = true; const kept = await lastTry("expired"); expired = false;
  refuse = true; const dropped = await lastTry("dropped"); refuse = false;
  check("an expired WhatsApp key never uses up an alert, other failures stop after eight", kept === "waiting" && dropped === "failed", [kept, dropped]);

  const same = form("double");
  const pair = await Promise.all([post("/api/enquiries", same, { from: "203.0.113.9" }), post("/api/enquiries", same, { from: "203.0.113.9" })]).then((l) => Promise.all(l.map((r) => r.json())));
  check("a double tap is one enquiry", pair[0].reference === pair[1].reference && Boolean(pair[0].reference), pair);
  const [evil, none, junk, bad, big, bot] = await Promise.all([
    post("/api/enquiries", form("evil"), { origin: "https://evil.example" }), post("/api/enquiries", form("none"), { origin: "" }), post("/api/enquiries", "{nope"),
    post("/api/enquiries", form("bad", { email: "nope" })), post("/api/enquiries", form("big", { message: "x".repeat(30000) })), post("/api/enquiries", form("bot", { website: "http://spam.example" })),
  ]);
  check("other websites cannot post here", evil.status === 403 && none.status === 403, [evil.status, none.status]);
  check("broken, invalid and huge requests are refused", junk.status === 400 && bad.status === 422 && big.status === 413, [junk.status, bad.status, big.status]);
  check("bot submissions are not stored", bot.status === 201 && (await admin.from("enquiries").select("id").eq("email", address("bot"))).data.length === 0);

  const [a1, a2, a3, a4, me, meOut] = await Promise.all([get("/account"), get("/admin"), get("/admin", customer.cookie()), get("/admin", boss.cookie()), get("/api/me", customer.cookie()), get("/api/me")]);
  check("private pages ask for sign-in", a1.status === 307 && a2.status === 307, [a1.status, a2.status]);
  const hidden = await a3.text();
  check("customers cannot open the inbox", !hidden.includes("Reply on WhatsApp") && !hidden.includes(address("guest")) && a3.status === 404, a3.status);
  const inbox = await a4.text();
  check("the owner sees enquiries in the inbox", a4.status === 200 && inbox.includes(address("guest")) && inbox.includes("Reply on WhatsApp") && inbox.includes("Expected budget (land part, without flights)"), a4.status);
  const support = await post("/api/enquiries", form("support", { kind: "support", trip: "", travellers: undefined, details: { subject: "Login" } }));
  check("the support form still works", support.status === 201, support.status);
  const health = await get("/api/health");
  check("the health check reaches the database", health.status === 200 && (await health.json()).ok === true, health.status);
  check("private pages are never cached", /no-store/.test(a4.headers.get("cache-control") ?? ""), a4.headers.get("cache-control"));
  check("the header knows who is signed in", (await me.json())?.email === customer.email && (await meOut.json()) === null);
  const tripId = (await admin.from("trips").select("id").eq("slug", "best-of-bali").single()).data.id;
  const [s1, s2] = [await post("/api/saved", { tripId, saved: true }, { cookie: customer.cookie() }), await post("/api/saved", { tripId, saved: true })];
  const account = await (await get("/account", customer.cookie())).text();
  check("saved trips and enquiries show in the account", s1.status === 200 && s2.status === 401 && account.includes("Best of Bali") && account.includes(mineRef), [s1.status, s2.status]);
  const callback = await get("/auth/callback?code=forged&next=https://evil.example");
  check("a forged sign-in link goes nowhere", callback.headers.get("location") === `${site}/login?problem=link`, callback.headers.get("location"));
  if (process.env.GOOGLE_CLIENT_ID) {
    const [start, login] = await Promise.all([get("/auth/google/start?next=https://evil.example"), get("/login").then((r) => r.text())]);
    const to = new URL(start.headers.get("location")), cookie = start.headers.get("set-cookie") ?? "";
    const kept = JSON.parse(decodeURIComponent(cookie.match(/lp_google=([^;]+)/)?.[1] ?? "null"));
    check("the Google button comes first and opens Google", login.indexOf("/auth/google/start") > 0 && login.indexOf("/auth/google/start") < login.indexOf('name="email"') && to.host === "accounts.google.com" && to.searchParams.get("redirect_uri") === `${site}/auth/google`, to.host);
    check("Google gets only a hash of the one-time code", to.searchParams.get("nonce") === createHash("sha256").update(kept.nonce).digest("hex") && /HttpOnly/i.test(cookie) && kept.next === "/account");
    const jar = cookie.split(";")[0], finish = "/auth/google/finish";
    const tries = await Promise.all([post(finish, { token: "a.b.c" }, { cookie: jar }), post(finish, { token: "a.b.c" }), post(finish, { token: "a.b.c" }, { cookie: jar, origin: "https://evil.example" })]);
    check("forged Google answers are refused", tries.map((r) => r.status).join() === "401,400,403" && !tries.some((r) => /sb-/.test(r.headers.get("set-cookie") ?? "")), tries.map((r) => r.status));
  }
} catch (e) { check("test run finished", false, e.stack); } finally { server.kill(); mock.close(); await cleanUp(); await putBack(); }
finish();
