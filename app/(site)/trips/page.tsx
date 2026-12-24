import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHead } from "@/components/page-head";
import { TripBrowser } from "@/components/trip-browser";
import { TripCard } from "@/components/trip-card";
import { getDestinations, getTrips } from "@/lib/catalogue";

export const revalidate = 3600;
export const metadata: Metadata = { title: "Trips", description: "Day-by-day trips you can take as they are or change to suit you.", alternates: { canonical: "/trips" } };

export default async function Trips() {
  const [all, places] = await Promise.all([getTrips(), getDestinations()]);
  // Only what the cards need is sent to the browser.
  const trips = all.map(({ id, slug, name, route, nights, price_inr, photo, destination }) => ({ id, slug, name, route, nights, price_inr, photo, destination }));
  return (
    <div className="wrap">
      <PageHead title="Trips" poster tone="red"><p className="lead">Take one as it is, or use it as a first draft. Prices are per person and confirmed for your dates.</p></PageHead>
      <Suspense fallback={<div className="trips">{trips.map((t) => <TripCard key={t.id} trip={t} />)}</div>}>
        <TripBrowser trips={trips} places={places.map(({ slug, name }) => ({ slug, name }))} />
      </Suspense>
    </div>
  );
}
