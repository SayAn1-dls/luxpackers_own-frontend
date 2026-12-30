import { hasBrief, tripBrief } from "./trip-brief";

export type Alert = {
  enquiry_id: string; reference: string; kind: string; name: string; email: string;
  phone: string; destination: string; trip: string; message: string; attempts: number;
  travellers: number | null; travel_month: string; details: Record<string, string>;
};

// WhatsApp rejects template values that are empty or contain line breaks, tabs or long runs of spaces.
const clean = (value: string, max: number) => {
  const text = value.replace(/\s+/g, " ").trim();
  return (text.length > max ? `${text.slice(0, max - 1)}…` : text) || "Not given";
};
const about = (a: Alert) => clean(a.trip || a.destination || (a.kind === "trip" ? "Open to ideas" : a.kind), 100);

/** Fills {{1}} to {{6}} of the template described in the README. A template value must stay on one line. */
export function templateValues(a: Alert): string[] {
  const query = hasBrief(a.kind, a.details)
    ? [...tripBrief(a).map(([label, value]) => `${label.replace(/ \(.*/, "")}: ${value}`), `Notes: ${a.message}`].join(" | ")
    : a.message;
  return [clean(a.reference, 20), clean(a.name, 80), clean(a.email, 120), clean(a.phone, 24), about(a), clean(query, 500)];
}

export function plainMessage(a: Alert): string {
  const who = [`Name: ${clean(a.name, 80)}`, `Email: ${clean(a.email, 120)}`, ...(a.phone ? [`Phone: ${clean(a.phone, 24)}`] : [])];
  if (!hasBrief(a.kind, a.details)) return [`*New Luxpackers enquiry ${a.reference}*`, "", ...who, `About: ${about(a)}`, "", clean(a.message, 1500)].join("\n");
  return [
    "*New trip query*", `Trip to: ${about(a)}`, `Reference: ${a.reference}`, "", ...who, "",
    ...tripBrief(a).map(([label, value]) => `• ${label}: ${clean(value, 200)}`), "", `Notes: ${clean(a.message, 1500)}`,
  ].join("\n");
}
