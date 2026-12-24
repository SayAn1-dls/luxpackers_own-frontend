import Link from "next/link";
import type { Destination } from "@/lib/catalogue";
import { Photo } from "./photo";

export function PlaceCard({ place, big = false }: { place: Destination; big?: boolean }) {
  return (
    <Link className="place" href={`/destinations/${place.slug}`} prefetch={false}>
      <div className="frame r43"><Photo id={place.photo} sizes={big ? "(max-width: 760px) 100vw, 58vw" : "(max-width: 760px) 100vw, (max-width: 1080px) 50vw, 33vw"} /></div>
      <h3>{place.name}</h3>
      <p>{place.summary}</p>
    </Link>
  );
}
