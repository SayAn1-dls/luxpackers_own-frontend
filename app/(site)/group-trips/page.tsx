import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/page-head";
import { Photo } from "@/components/photo";
import { getDepartures } from "@/lib/catalogue";
import { day, price } from "@/lib/format";

export const revalidate = 600;
export const metadata: Metadata = { title: "Group trips", description: "Fixed departures with a trip captain, and private trips for your own group.", alternates: { canonical: "/group-trips" } };

export default async function GroupTrips() {
  const departures = await getDepartures();
  return (
    <div className="wrap">
      <PageHead title="Group trips" poster><p className="lead">Join a scheduled departure and meet your travel crew, or bring your own and we will run it just for you.</p></PageHead>
      {departures.length > 0 ? (
        <ul className="rows">{departures.map((d) => (
          <li key={d.id}>
            <div className="frame r32"><Photo id={d.trip.photo} sizes="(max-width: 760px) 100vw, 45vw" /></div>
            <div><h2>{d.trip.name}</h2><p>{day(d.starts_on)} to {day(d.ends_on)}</p><p className="quiet">{d.trip.route.join(" – ")}</p>
              <p>{price(d.price_inr ?? d.trip.price_inr)}. {d.seats_left > 0 ? `${d.seats_left} of ${d.seats_total} places left.` : "Full. Ask about the waiting list."}</p>
              <p><Link className="link" href={`/trips/${d.trip.slug}`} prefetch={false}>See the trip</Link></p></div>
          </li>))}</ul>
      ) : (
        <div className="empty"><h2>New dates are being planned</h2><p>No group departures are open right now. If there are a few of you, we can run any trip privately on dates that suit you.</p><Link className="button" href="/contact?people=8">Plan a private group</Link></div>
      )}
      <section className="section"><ul className="rows"><li>
        <div className="frame r32"><Photo id="manali" sizes="(max-width: 760px) 100vw, 45vw" /></div>
        <div><h2>Friends, families, offices</h2><p>One person to talk to, one clear plan for everybody and no shared spreadsheet. We handle rooms, transport and the person who always arrives late.</p><p><Link className="link" href="/contact">Tell us about your group</Link></p></div>
      </li></ul></section>
    </div>
  );
}
