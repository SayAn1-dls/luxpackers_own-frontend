export type Alert = {
  enquiry_id: string; reference: string; kind: string; name: string; email: string;
  phone: string; destination: string; trip: string; message: string; attempts: number;
};

// WhatsApp rejects template values that are empty or contain line breaks, tabs or long runs of spaces.
const clean = (value: string, max: number) => {
  const text = value.replace(/\s+/g, " ").trim();
  return (text.length > max ? `${text.slice(0, max - 1)}…` : text) || "Not given";
};

/** Fills {{1}} to {{6}} of the template described in the README. */
export function templateValues(a: Alert): string[] {
  return [
    clean(a.reference, 20),
    clean(a.name, 80),
    clean(a.email, 120),
    clean(a.phone, 24),
    clean(a.trip || a.destination || a.kind, 100),
    clean(a.message, 500),
  ];
}

export function plainMessage(a: Alert): string {
  const [reference, name, email, , trip, message] = templateValues(a);
  return `New Luxpackers enquiry ${reference}\n\nName: ${name}\nEmail: ${email}\nTrip: ${trip}\n\n${message}`;
}
