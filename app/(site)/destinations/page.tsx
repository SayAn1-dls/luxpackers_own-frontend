import type { Metadata } from "next";
import { PageHead } from "@/components/page-head";
import { PlaceCard } from "@/components/place-card";
import { getDestinations } from "@/lib/catalogue";

export const revalidate = 3600;
export const metadata: Metadata = { title: "Destinations", description: "Where Luxpackers travels, from Himachal and Sikkim to Bali, Turkey and Tanzania.", alternates: { canonical: "/destinations" } };

export default async function Destinations() {
  const places = await getDestinations();
  return (
    <div className="wrap">
      <PageHead title="Destinations" poster><p className="lead">Places we know well enough to plan properly.</p></PageHead>
      {(["International", "India"] as const).map((region, i) => (
        <section key={region} className={i ? "section" : ""}>
          <h2 className="blocktitle">{region === "India" ? "Within India" : "Further away"}</h2>
          <div className="places">{places.filter((p) => p.region === region).map((p) => <PlaceCard key={p.slug} place={p} />)}</div>
        </section>
      ))}
    </div>
  );
}
