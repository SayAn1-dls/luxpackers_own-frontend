import { afterEach, describe, expect, it, vi } from "vitest";
import { clientIp } from "@/lib/client-ip";
import { enquirySchema, fieldErrors } from "@/lib/enquiry";
import { nextMonths, price } from "@/lib/format";
import { safeNext } from "@/lib/safe-next";
import { plainMessage, templateValues } from "@/lib/whatsapp-message";
import { destinations, trips } from "@/content/catalogue.mjs";
import { experiences } from "@/content/experiences";
import { stories } from "@/content/stories";
import photos from "@/content/photos.json";

const good = { clientKey: "3f0f7c1e-6d0f-4c39-9d8a-2f6f6f6f6f6f", kind: "trip", name: "Asha Rao", email: "asha@example.com", phone: "+91 98765 43210", travellers: 2, details: { tripType: "Couple", days: "6", departureCity: "Kolkata" }, consent: true };
const ask = { ...good, kind: "support", details: {}, message: "Please change my email" };
const alert = { enquiry_id: "1", reference: "LX-1", kind: "trip", name: "Asha", email: "a@example.com", phone: "", destination: "", trip: "", message: "Two of us", attempts: 1, travellers: null, travel_month: "", details: {} };

describe("enquiry rules", () => {
  it("accepts a normal enquiry", () => expect(enquirySchema.safeParse(good).success).toBe(true));
  it.each([
    ["email", { email: "nope" }], ["phone", { phone: "call me" }], ["name", { name: "A" }],
    ["consent", { consent: false }], ["travellers", { travellers: 0 }], ["name", { name: "Asha\nBcc: x" }],
  ])("rejects a bad %s", (field, change) => {
    const result = enquirySchema.safeParse({ ...good, ...change });
    expect(result.success).toBe(false);
    if (!result.success) expect(fieldErrors(result.error)).toHaveProperty(field);
  });
  it("reports every problem at once", () => {
    const result = enquirySchema.safeParse({ ...good, name: "", email: "", phone: "", travellers: "", consent: false, details: {} });
    expect(result.success).toBe(false);
    if (!result.success) expect(Object.keys(fieldErrors(result.error)).sort()).toEqual(["consent", "days", "departureCity", "email", "name", "travellers", "tripType"]);
  });
  it("explains missing answers in plain words", () => {
    const result = enquirySchema.safeParse({ clientKey: good.clientKey, kind: "trip", name: "", email: "", details: {}, consent: false });
    if (result.success) throw new Error("should be refused");
    for (const text of Object.values(fieldErrors(result.error))) expect(text).not.toMatch(/invalid|expected|undefined|NaN/i);
  });
  it("refuses fields we did not ask for", () => expect(enquirySchema.safeParse({ ...good, status: "won" }).success).toBe(false));
  it("asks for a real message everywhere but the trip form", () => {
    expect(enquirySchema.safeParse(ask).success).toBe(true);
    expect(enquirySchema.safeParse({ ...ask, message: "hi" }).success).toBe(false);
    expect(enquirySchema.parse({ ...good, message: " " }).message).toBe("No extra notes.");
  });
  it.each([
    ["days", "0"], ["days", "61"], ["days", "a week"], ["tripType", "Alone"], ["travelDate", "2020-01-01"], ["travelDate", "2027-02-31"], ["travelDate", "soon"],
    ["occasion", "Party"], ["budget", "cheap"], ["budget", "-5000"], ["departureCity", "Pune\nBcc: x"], ["extra", "x"],
  ])("rejects a bad trip answer: %s %s", (field, value) => {
    const result = enquirySchema.safeParse({ ...good, details: { ...good.details, [field]: value } });
    expect(result.success).toBe(false);
    if (!result.success && field !== "extra") expect(fieldErrors(result.error)).toHaveProperty(field);
  });
  it("reads a budget however it is typed", () => {
    const result = enquirySchema.parse({ ...good, details: { ...good.details, budget: "₹1,20,000" } });
    expect(result.details).toHaveProperty("budget", "120000");
  });
  it("never needs a phone number", () => expect(enquirySchema.safeParse({ ...good, phone: undefined }).success).toBe(true));
});

describe("return address after sign-in", () => {
  it("keeps pages on this site", () => expect(safeNext("/trips/best-of-bali?x=1#plan")).toBe("/trips/best-of-bali?x=1#plan"));
  it.each(["https://evil.example", "//evil.example", "/\\evil.example", "/\t/evil.example", "javascript:alert(1)", "", null, undefined])(
    "never leaves the site: %s", (value) => expect(safeNext(value)).toBe("/account"));
});

describe("visitor address", () => {
  afterEach(() => vi.unstubAllEnvs());
  it("ignores a forged header on Vercel", () => {
    vi.stubEnv("VERCEL", "1");
    expect(clientIp(new Headers({ "x-forwarded-for": "6.6.6.6", "x-vercel-forwarded-for": "1.2.3.4" }))).toBe("1.2.3.4");
  });
});

describe("WhatsApp alert", () => {
  it("puts the name, email and query in a plain message", () => {
    const text = plainMessage({ ...alert, destination: "Oman" });
    for (const part of ["LX-1", "Asha", "a@example.com", "Oman", "Two of us"]) expect(text).toContain(part);
  });

  const full = { ...alert, trip: "Best of Bali", travellers: 2, details: {
    tripType: "Couple", days: "6", travelDate: "2027-03-14", occasion: "Anniversary", places: "Ubud, Nusa Penida", budget: "120000", budgetFor: "Whole group", departureCity: "Kolkata", arrivalCity: "Denpasar" } };
  it("answers every question the team asks, one per line", () => {
    const lines = plainMessage(full).split("\n");
    for (const l of ["Trip to: Best of Bali", "• How many pax: 2", "• Travel dates: 14 Mar 2027", "• No. of days: 6", "• Trip type: Couple", "• Special event: Anniversary", "• Preferred locations: Ubud, Nusa Penida",
      "• Expected budget (land part, without flights): ₹1,20,000 whole group", "• Departure and arrival city: From Kolkata, arriving Denpasar", "Notes: Two of us"]) expect(lines).toContain(l);
  });
  it("fits the longest answers in the template, cutting only the notes", () => {
    const long = { ...full, message: "x".repeat(4000), details: { ...full.details, places: "p".repeat(160) } };
    const query = templateValues(long)[5];
    expect(query.length).toBeLessThanOrEqual(500); expect(query).toContain("p".repeat(160)); expect(query).toContain("Notes: x");
  });

  it("fills all six blanks without line breaks or empties", () => {
    const values = templateValues({ ...alert, trip: "Best of Bali", message: "Line one\n\nline   two\t" + "x".repeat(900), attempts: 1 });
    expect(values).toHaveLength(6);
    for (const v of values) { expect(v).not.toMatch(/[\n\t]| {2,}/); expect(v.length).toBeGreaterThan(0); }
    expect(values[3]).toBe("Not given");
    expect(values[5].length).toBeLessThanOrEqual(500);
  });
});

describe("content", () => {
  const places = new Set(destinations.map((d) => d.slug));
  const slugs = new Set(trips.map((t) => t.slug));
  it("uses only photos that exist and are credited", () => {
    const used = [...destinations, ...trips].flatMap((x) => [x.photo, ...x.gallery]).concat([...experiences, ...stories].map((x) => x.photo));
    expect([...new Set(used)].filter((id) => !(id in photos))).toEqual([]);
    for (const p of Object.values(photos)) { expect(p.author).not.toBe(""); expect(p.license).toMatch(/^(CC|FAL|Public domain)/); }
  });
  it("has one plan entry for every day", () => { for (const t of trips) expect([t.slug, t.itinerary.length, t.nights]).toEqual([t.slug, t.days, t.days - 1]); });
  it("links only to real trips and places", () => {
    for (const t of trips) expect(places).toContain(t.destination);
    for (const e of experiences) { expect(places).toContain(e.destination); if (e.trip) expect(slugs).toContain(e.trip); }
    for (const s of stories) expect(places).toContain(s.destination);
  });
  it("formats prices the Indian way", () => { expect(price(151999)).toBe("From ₹1,51,999"); expect(price(null)).toBe("Price on request"); });
  it("lists twelve months without skipping any", () => {
    const months = nextMonths(new Date("2026-12-31T20:00:00Z"));
    expect(months[0]).toBe("December 2026"); expect(months[2]).toBe("February 2027"); expect(new Set(months).size).toBe(12);
  });
});
