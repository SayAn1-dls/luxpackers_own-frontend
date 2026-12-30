import { day, rupees } from "./format";

export const tripTypes = ["Solo", "Couple", "Group", "Senior citizens"] as const;
export const occasions = ["Birthday", "Anniversary", "Honeymoon", "Bachelor's or bachelorette", "Other"] as const;
export const budgetBases = ["Per person", "Whole group"] as const;

type Source = { travellers: number | null; travel_month: string; details: Record<string, string> };

/**
 * The questions our team asks every traveller, in the order they ask them.
 * WhatsApp, the inbox and the customer's account all read from here, so they always agree.
 */
export function tripBrief({ travellers, travel_month, details: d }: Source): [label: string, value: string][] {
  const cities = [d.departureCity && `From ${d.departureCity}`, d.arrivalCity && `arriving ${d.arrivalCity}`].filter(Boolean).join(", ");
  return [
    ["How many pax", travellers ? String(travellers) : ""],
    ["Travel dates", d.travelDate ? day(d.travelDate) : travel_month || "Flexible"],
    ["No. of days", d.days ?? ""],
    ["Trip type", d.tripType ?? ""],
    ["Special event", d.occasion || "None"],
    ["Expected budget (land part, without flights)", d.budget ? `${rupees(Number(d.budget))} ${(d.budgetFor || "Per person").toLowerCase()}` : "Not sure yet"],
    ["Departure and arrival city", cities],
    ["Preferred locations", d.places || "Open to ideas"],
  ].map(([label, value]) => [label, value || "Not given"]);
}

/** Enquiries sent before these questions existed have no trip type. */
export const hasBrief = (kind: string, details: Record<string, string>) => kind === "trip" && Boolean(details.tripType);
