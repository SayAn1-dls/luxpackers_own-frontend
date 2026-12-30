import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EnquiryForm } from "@/components/enquiry-form";
import { Mosaic } from "@/components/mosaic";
import { PageHead } from "@/components/page-head";
import { TripCard } from "@/components/trip-card";
import { getTrip, getTrips } from "@/lib/catalogue";
import { nextMonths, price } from "@/lib/format";

export const revalidate = 3600;
type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = async () => (await getTrips()).map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const trip = await getTrip((await params).slug);
  if (!trip) return {};
  return { title: trip.name, description: trip.summary, alternates: { canonical: `/trips/${trip.slug}` }, openGraph: { images: [`/photos/${trip.photo}-1280.webp`] } };
}

export default async function TripPage({ params }: Props) {
  const trip = await getTrip((await params).slug);
  if (!trip) notFound();
  const others = (await getTrips()).filter((t) => t.id !== trip.id)
    .sort((a, b) => Number(b.destination.slug === trip.destination.slug) - Number(a.destination.slug === trip.destination.slug)).slice(0, 3);
  return (
    <div className="wrap">
      <PageHead title={trip.name} crumb={{ href: `/destinations/${trip.destination.slug}`, label: trip.destination.name }}><p className="lead">{trip.summary}</p></PageHead>
      <Mosaic photos={[trip.photo, ...trip.gallery]} />
      <div className="detail">
        <div>
          <section><h2>What stands out</h2><ul className="ticks">{trip.highlights.map((h) => <li key={h}>{h}</li>)}</ul></section>
          <section><h2>Day by day</h2>
            <ol className="days">{trip.itinerary.map((d, i) => <li key={i}><span className="n">Day {i + 1}</span><div><h3>{d.title}</h3><p>{d.text}</p></div></li>)}</ol>
          </section>
          <section className="two">
            <div><h3>Included</h3><ul className="ticks small">{trip.inclusions.map((x) => <li key={x}>{x}</li>)}</ul></div>
            <div><h3>Not included</h3><ul className="ticks small">{trip.exclusions.map((x) => <li key={x}>{x}</li>)}</ul></div>
          </section>
          <section><h2>Booking and cancelling</h2>
            <div className="prose"><p>A 15% deposit confirms your place, with the balance due 20 days before travel. Cancel more than 30 days ahead for a refund, less any non-refundable costs. The <Link href="/refund-policy">refund policy</Link> has the details.</p></div>
          </section>
          <section id="plan"><h2>Customise this trip</h2>
            <p style={{ marginBottom: 28 }}>Change the dates, the pace or the places. Tell us what you need and a travel expert will rework the plan.</p>
            <EnquiryForm kind="trip" trip={{ slug: trip.slug, name: trip.name, days: trip.days }} months={nextMonths()} />
          </section>
        </div>
        <aside className="panel">
          <p className="price">{price(trip.price_inr)}</p>
          <p className="small quiet">{trip.price_inr ? "Per person, sharing. Confirmed for your dates." : "Depends on dates and group size."}</p>
          <dl>
            <div><dt>Length</dt><dd>{trip.nights} nights, {trip.days} days</dd></div>
            <div><dt>Style</dt><dd>{trip.style}</dd></div>
            <div><dt>Route</dt><dd>{trip.route.join(", ")}</dd></div>
          </dl>
          <a className="button wide" href="#plan">Customise this trip</a>
        </aside>
      </div>
      <section className="section"><div className="sectionhead"><h2>You might also like</h2></div><div className="trips">{others.map((t) => <TripCard key={t.id} trip={t} />)}</div></section>
    </div>
  );
}
