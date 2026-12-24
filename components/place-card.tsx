import Link from "next/link";
import type { Destination, Trip } from "@/lib/catalogue";
import { rupees } from "@/lib/format";
import { Photo } from "./photo";

export function PlaceCard({ place, trips, eager }: { place: Destination; trips: Trip[]; eager?: boolean }) {
  const here = trips.filter((t) => t.destination.slug === place.slug);
  const prices = here.flatMap((t) => (t.price_inr ? [t.price_inr] : []));
  return (
    <Link className="place" href={`/destinations/${place.slug}`} prefetch={false}>
      <div className="frame"><Photo id={place.photo} eager={eager} sizes="(max-width: 760px) 50vw, (max-width: 1080px) 33vw, 25vw" /></div>
      <h3>{place.name}</h3>
      <p>{here.length ? `${here.length} ${here.length === 1 ? "trip" : "trips"}${prices.length ? `, from ${rupees(Math.min(...prices))}` : ""}` : "Planned on request"}</p>
    </Link>
  );
}
