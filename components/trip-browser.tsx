"use client";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { TripCard, type CardTrip } from "./trip-card";

type Row = CardTrip & { destination: { slug: string; name: string; region: string } };
const lengths: Record<string, (n: number) => boolean> = { short: (n) => n <= 5, week: (n) => n >= 6 && n <= 7, long: (n) => n >= 8 };

export function TripBrowser({ trips, places }: { trips: Row[]; places: { slug: string; name: string }[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  const get = (k: string) => params.get(k) ?? "";
  const set = (k: string, v: string) => {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v); else next.delete(k);
    router.replace(`${path}${next.size ? `?${next}` : ""}`, { scroll: false });
  };
  const max = Number(get("budget")) || 0;
  const shown = trips.filter((t) =>
    (!get("to") || t.destination.slug === get("to")) &&
    (!get("region") || t.destination.region === get("region")) &&
    (!lengths[get("length")] || lengths[get("length")](t.nights)) &&
    (!max || (t.price_inr !== null && t.price_inr <= max)));
  const place = places.find((p) => p.slug === get("to"));
  const ask = new URLSearchParams({ ...(place && { destination: place.name }), ...(get("month") && { month: get("month") }), ...(get("people") && { people: get("people") }) });

  const select = (key: string, label: string, options: [string, string][]) => (
    <label>{label}
      <select value={get(key)} onChange={(e) => set(key, e.target.value)}>
        {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
      </select>
    </label>
  );
  return (
    <>
      <div className="filters" role="group" aria-label="Filter trips">
        {select("to", "Destination", [["", "Anywhere"], ...places.map((p): [string, string] => [p.slug, p.name])])}
        {select("region", "Region", [["", "India and abroad"], ["India", "India"], ["International", "International"]])}
        {select("length", "Length", [["", "Any length"], ["short", "Up to 5 nights"], ["week", "6 to 7 nights"], ["long", "8 nights or more"]])}
        {select("budget", "Budget per person", [["", "Any budget"], ["50000", "Up to ₹50,000"], ["60000", "Up to ₹60,000"], ["75000", "Up to ₹75,000"]])}
      </div>
      <p className="sr" role="status">{shown.length} trips shown</p>
      {shown.length > 0 ? (
        <div className="trips">{shown.map((t) => <TripCard key={t.id} trip={t} />)}</div>
      ) : (
        <div className="empty">
          <h2>{place ? `We plan ${place.name} to order` : "Nothing matches those filters"}</h2>
          <p>{place ? "There is no ready-made trip here right now. Tell us your dates and we will build one around you." : "Try a wider budget or length, or tell us what you have in mind and we will plan it for you."}</p>
          <Link className="button" href={`/contact?${ask}`}>Plan a trip with us</Link>
        </div>
      )}
    </>
  );
}
