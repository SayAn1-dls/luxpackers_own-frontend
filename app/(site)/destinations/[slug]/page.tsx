import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Mosaic } from "@/components/mosaic";
import { TripCard } from "@/components/trip-card";
import { getDestination, getDestinations, getTrips } from "@/lib/catalogue";

export const revalidate = 3600;
type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = async () => (await getDestinations()).map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const place = await getDestination((await params).slug);
  if (!place) return {};
  return { title: `${place.name} trips`, description: place.summary, alternates: { canonical: `/destinations/${place.slug}` }, openGraph: { images: [`/photos/${place.photo}-1280.webp`] } };
}

export default async function DestinationPage({ params }: Props) {
  const place = await getDestination((await params).slug);
  if (!place) notFound();
  const trips = (await getTrips()).filter((t) => t.destination.slug === place.slug);
  const ask = `/contact?destination=${encodeURIComponent(place.name)}`;
  return (
    <div className="wrap">
      <header className="pagehead">
        <p className="crumbs"><Link href="/destinations">Destinations</Link></p>
        <h1>{place.name}</h1><p className="lead">{place.summary}</p>
      </header>
      <Mosaic photos={[place.photo, ...place.gallery]} />
      <dl className="facts4">
        <div><dt>Best months</dt><dd>{place.best_months}</dd></div>
        <div><dt>Getting there</dt><dd>{place.flight_time}</dd></div>
        <div><dt>Currency</dt><dd>{place.currency}</dd></div>
        <div><dt>Language</dt><dd>{place.language}</dd></div>
      </dl>
      <div className="prose lead" style={{ marginTop: 48 }}>{place.body.map((p) => <p key={p}>{p}</p>)}</div>
      <section className="section">
        {trips.length > 0 ? (
          <><div className="sectionhead"><h2>Trips in {place.name}</h2><Link className="link" href={ask}>Plan something different</Link></div>
            <div className="trips">{trips.map((t) => <TripCard key={t.id} trip={t} />)}</div></>
        ) : (
          <div className="empty"><h2>We plan {place.name} to order</h2><p>There is no fixed itinerary here. Tell us your dates and what you enjoy, and we will build the trip around you.</p><Link className="button" href={ask}>Plan a trip to {place.name}</Link></div>
        )}
      </section>
    </div>
  );
}
