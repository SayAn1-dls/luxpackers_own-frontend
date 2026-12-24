export const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;
export const price = (n: number | null) => (n ? `From ${rupees(n)}` : "Price on request");
export const length = (nights: number) => `${nights} nights`;
export const day = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

/** The next twelve months, starting with this one. */
export function nextMonths(from = new Date()): string[] {
  return Array.from({ length: 12 }, (_, i) =>
    new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth() + i, 1))
      .toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }));
}
