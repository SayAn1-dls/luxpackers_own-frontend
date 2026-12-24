import Link from "next/link";
import { length, rupees } from "@/lib/format";
import { Photo } from "./photo";
import { SaveButton } from "./save-button";

export type CardTrip = { id: number; slug: string; name: string; route: string[]; nights: number; price_inr: number | null; photo: string };

export function TripCard({ trip }: { trip: CardTrip }) {
  return (
    <article className="card">
      {/* No prefetch: it would download the large photo of every trip on screen. */}
      <Link href={`/trips/${trip.slug}`} prefetch={false}>
        <div className="frame r43"><Photo id={trip.photo} sizes="(max-width: 760px) 100vw, (max-width: 1080px) 50vw, 33vw" /></div>
        <div className="body">
          <h3>{trip.name}</h3>
          <p className="route">{trip.route.join(" – ")}</p>
          <p className="facts"><span>{length(trip.nights)}</span>{trip.price_inr ? <span>From <b>{rupees(trip.price_inr)}</b></span> : <span>Price on request</span>}</p>
        </div>
      </Link>
      <SaveButton tripId={trip.id} name={trip.name} />
    </article>
  );
}
