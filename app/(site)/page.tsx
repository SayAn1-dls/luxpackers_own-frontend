import Link from "next/link";
import { Photo } from "@/components/photo";
import { PlaceCard } from "@/components/place-card";
import { TripCard } from "@/components/trip-card";
import { stories } from "@/content/stories";
import { getDestinations, getTrips } from "@/lib/catalogue";
import { nextMonths } from "@/lib/format";

export const revalidate = 3600;
const front = ["bali", "turkey", "himachal-pradesh", "vietnam", "tanzania"];
const picks = ["best-of-bali", "turkey-istanbul-cappadocia", "spiti-expedition"];

export default async function Home() {
  const [places, trips] = await Promise.all([getDestinations(), getTrips()]);
  const by = <T extends { slug: string }>(list: T[], slugs: string[]) => slugs.flatMap((s) => list.filter((x) => x.slug === s));
  return (
    <>
      <section className="hero wrap">
        <div className="top">
          <h1>Unforgettable journeys, quietly looked after.</h1>
          <p className="lead">We plan trips across India and abroad, day by day, and stay on call until you are home.</p>
        </div>
        <form className="finder" action="/trips">
          <label>Where
            <select name="to" defaultValue=""><option value="">Anywhere</option>{places.map((p) => <option key={p.slug} value={p.slug}>{p.name}</option>)}</select>
          </label>
          <label>When
            <select name="month" defaultValue=""><option value="">Any month</option>{nextMonths().map((m) => <option key={m}>{m}</option>)}</select>
          </label>
          <label>Travellers
            <select name="people" defaultValue="2">{[1, 2, 3, 4, 5, 6, 8, 10, 12].map((n) => <option key={n}>{n}</option>)}</select>
          </label>
          <button className="button">Find trips</button>
        </form>
      </section>
      <figure className="herophoto">
        <Photo id="komodo" sizes="100vw" eager />
        <figcaption className="wrap caption">Padar Island, Komodo National Park</figcaption>
      </figure>

      <section className="section wrap">
        <div className="sectionhead"><h2>Where to next</h2><Link className="link" href="/destinations">All {places.length} destinations</Link></div>
        <div className="places feature">{by(places, front).map((p, i) => <PlaceCard key={p.slug} place={p} big={i < 2} />)}</div>
      </section>

      <section className="section wrap">
        <div className="sectionhead"><h2>Three good places to start</h2><Link className="link" href="/trips">All {trips.length} trips</Link></div>
        <div className="trips">{by(trips, picks).map((t) => <TripCard key={t.id} trip={t} />)}</div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>How it works</h2>
          <ol className="steps">
            <li><h3>Tell us the idea</h3><p>A place, a month, or just a feeling. Send it in a minute, without an account.</p></li>
            <li><h3>We plan it with you</h3><p>One of our team gets in touch, then shapes the route, stays and budget until it is right.</p></li>
            <li><h3>You go. We stay on call</h3><p>Every stay and transfer is checked before you leave, and a person answers if plans change.</p></li>
          </ol>
        </div>
      </section>

      <section className="section wrap">
        <div className="voices">
          <blockquote>
            <p>“From the private sunset cruise in Santorini to the secluded villa in Bali, every moment was pure magic. They thought of details we hadn’t even considered.”</p>
            <footer>Nidhi and Pihu, honeymoon</footer>
          </blockquote>
          <div className="minor">
            <blockquote><p>“Our family safari in Tanzania was perfectly tailored. The private guide they arranged was exceptional.”</p><footer>Udit, family safari</footer></blockquote>
            <blockquote><p>“Luxpackers made managing a large group feel effortless.”</p><footer>The Adventure Squad, ten friends in Himachal</footer></blockquote>
          </div>
        </div>
      </section>

      <section className="section wrap">
        <div className="sectionhead"><h2>Read before you pack</h2><Link className="link" href="/stories">All stories</Link></div>
        <div className="places">
          {stories.slice(0, 3).map((s) => (
            <Link key={s.slug} className="place" href={`/stories/${s.slug}`} prefetch={false}>
              <div className="frame r32"><Photo id={s.photo} sizes="(max-width: 760px) 100vw, 33vw" /></div>
              <h3>{s.title}</h3><p>{s.summary}</p>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
