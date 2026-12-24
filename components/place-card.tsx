import Link from "next/link";
import type { Destination } from "@/lib/catalogue";
import { Fit } from "./fit";
import { Photo } from "./photo";

export function PlaceCard({ place }: { place: Destination }) {
  return (
    <Link className="place" href={`/destinations/${place.slug}`} prefetch={false}>
      <div className="frame"><Photo id={place.photo} sizes="(max-width: 760px) 100vw, (max-width: 1080px) 50vw, 66vw" /><h3><Fit cap={28} phone={30}>{place.name}</Fit></h3></div>
      <p>{place.summary}</p>
    </Link>
  );
}
