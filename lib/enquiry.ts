import { z } from "zod";
import { budgetBases, occasions, tripTypes } from "./trip-brief";

const line = (max: number) => z.string().trim().max(max).regex(/^[^\u0000-\u001f\u007f]*$/, "Please remove line breaks.");
const optionalLine = (max: number) => line(max).optional().default("");
const DAY = 86_400_000;

/** A real calendar day, from today (anywhere in the world) to three years ahead. */
function travelDay(value: string) {
  const at = Date.parse(`${value}T00:00:00Z`);
  return /^\d{4}-\d\d-\d\d$/.test(value) && !Number.isNaN(at) && new Date(at).toISOString().startsWith(value)
    && at > Date.now() - 2 * DAY && at < Date.now() + 3 * 366 * DAY;
}

const person = {
  clientKey: z.uuid(),
  name: line(120).min(2, "Please tell us your name."),
  email: z.string().trim().max(254).pipe(z.email("Please enter a valid email address.")),
  phone: optionalLine(24).refine((v) => v === "" || /^\+?[\d\s()-]{7,24}$/.test(v), "Please enter a valid phone number."),
  trip: optionalLine(80),
  destination: optionalLine(120),
  travelMonth: optionalLine(40),
  consent: z.literal(true, { error: "Please agree so we can contact you." }),
  website: z.string().max(200).optional().default(""), // hidden field that only bots fill in
};
const travellers = z.coerce.number({ error: "How many people are going?" }).int("Please enter a whole number.").min(1, "At least one person.").max(99, "For 100 or more, please email us.");

const tripDetails = z.object({
  tripType: z.enum(tripTypes, { error: "Please choose one." }),
  days: z.string({ error: "Roughly how many days?" }).trim().regex(/^([1-9]|[1-5]\d|60)$/, "Please enter 1 to 60 days."),
  travelDate: z.string().refine(travelDay, "Please choose a date from today onwards.").optional(),
  occasion: z.enum(occasions, { error: "Please choose one." }).optional(),
  places: line(160).optional(),
  budget: z.string().max(20).transform((v) => v.replace(/[₹,\s]/g, "")).pipe(z.string().regex(/^[1-9]\d{2,8}$/, "Please enter an amount in rupees, like 60000.")).optional(),
  budgetFor: z.enum(budgetBases).optional(),
  departureCity: z.string({ error: "Which city will you start from?" }).pipe(line(80).min(2, "Which city will you start from?")),
  arrivalCity: line(80).optional(),
}).strict();

const trip = z.object({
  ...person, kind: z.literal("trip"), travellers, details: tripDetails,
  message: z.string().trim().max(4000).optional().default("").transform((v) => v || "No extra notes."),
}).strict();

const other = z.object({
  ...person, kind: z.enum(["support", "issue", "internship"]), travellers: travellers.optional(),
  message: z.string().trim().min(10, "A sentence or two is enough.").max(4000),
  details: z.record(z.string().max(40), z.string().trim().max(1200)).optional().default({})
    .refine((d) => Object.keys(d).length <= 20, "Too many answers."),
}).strict();

export const enquirySchema = z.discriminatedUnion("kind", [trip, other]);
export type Enquiry = z.infer<typeof enquirySchema>;

/** One message per form field. Answers inside `details` are reported under their own name. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const { path, message } of error.issues) out[String((path[0] === "details" && path[1]) || path[0] || "form")] ??= message;
  return out;
}
