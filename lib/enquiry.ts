import { z } from "zod";

const line = (max: number) => z.string().trim().max(max).regex(/^[^\u0000-\u001f\u007f]*$/, "Please remove line breaks.");
const optionalLine = (max: number) => line(max).optional().default("");

export const enquirySchema = z
  .object({
    clientKey: z.uuid(),
    kind: z.enum(["trip", "support", "issue", "internship"]),
    name: line(120).min(2, "Please tell us your name."),
    email: z.string().trim().max(254).pipe(z.email("Please enter a valid email address.")),
    phone: optionalLine(24).refine((v) => v === "" || /^\+?[\d\s()-]{7,24}$/.test(v), "Please enter a valid phone number."),
    trip: optionalLine(80),
    destination: optionalLine(120),
    travelMonth: optionalLine(40),
    travellers: z.coerce.number().int().min(1).max(99).optional(),
    message: z.string().trim().min(10, "A sentence or two is enough.").max(4000),
    details: z.record(z.string().max(40), z.string().trim().max(1200)).optional().default({})
      .refine((d) => Object.keys(d).length <= 20, "Too many answers."),
    consent: z.literal(true, { error: "Please agree so we can contact you." }),
    website: z.string().max(200).optional().default(""), // hidden field that only bots fill in
  })
  .strict()
  .refine((v) => v.kind !== "trip" || Boolean(v.phone), {
    path: ["phone"], message: "Please add a number so we can reach you on WhatsApp.",
    // Checked even when other fields are wrong, so every problem is shown at once.
    when: ({ value }) => typeof value === "object" && value !== null,
  });

export type Enquiry = z.infer<typeof enquirySchema>;

export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) out[String(issue.path[0] ?? "form")] ??= issue.message;
  return out;
}
