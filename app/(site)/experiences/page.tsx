import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/page-head";
import { Photo } from "@/components/photo";
import { experiences } from "@/content/experiences";

export const metadata: Metadata = { title: "Luxperiences", description: "Single moments worth planning a whole trip around.", alternates: { canonical: "/experiences" } };

export default function Experiences() {
  return (
    <div className="wrap">
      <PageHead title="Luxperiences" poster tone="red"><p className="lead">Single moments worth planning a whole trip around. Add one to any itinerary.</p></PageHead>
      <div className="rows">{experiences.map((e) => (
        <article key={e.slug} id={e.slug}>
          <div className="frame r32"><Photo id={e.photo} sizes="(max-width: 760px) 100vw, 45vw" /></div>
          <div><p className="small quiet">{e.place}</p><h2>{e.name}</h2><p>{e.text}</p><p className="small quiet">{e.practical}</p>
            <p><Link className="link" href={e.trip ? `/trips/${e.trip}` : `/destinations/${e.destination}`} prefetch={false}>{e.trip ? "See the trip" : "See the destination"}</Link></p></div>
        </article>))}</div>
    </div>
  );
}
