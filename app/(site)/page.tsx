import Link from "next/link";
import { Fit } from "@/components/fit";
import { Photo } from "@/components/photo";
import { Stage } from "@/components/stage";
import { TripCard } from "@/components/trip-card";
import { Wild } from "@/components/wild";
import { stories } from "@/content/stories";
import { getDestinations, getTrips } from "@/lib/catalogue";
import { nextMonths } from "@/lib/format";

export const revalidate = 3600;
const front = ["bali", "turkey", "vietnam", "himachal-pradesh", "tanzania"];
const picks = ["best-of-bali", "turkey-istanbul-cappadocia", "spiti-expedition"];
const chips = [
  ["/trips?region=India", "Within India"], ["/trips?region=International", "Abroad"], ["/trips?length=short", "Up to 5 nights"],
  ["/trips?budget=60000", "Under ₹60,000"], ["/group-trips", "Group trips"],
];
const steps = [
  { title: "Tell us the idea", text: "A place, a month, or just a feeling. Send it in a minute, without an account." },
  { title: "We plan it with you", text: "One of our team gets in touch, then shapes the route, stays and budget until it is right." },
  { title: "You go, we stay on call", text: "Every stay and transfer is checked before you leave, and a person answers if plans change." },
];

export default async function Home() {
  const [places, trips] = await Promise.all([getDestinations(), getTrips()]);
  const by = <T extends { slug: string }>(list: T[], slugs: string[]) => slugs.flatMap((s) => list.filter((x) => x.slug === s));
  return (
    <>
      <Stage slides={by(places, front).map((p, i) => ({
        slug: p.slug, name: p.name,
        photo: <Photo id={p.photo} sizes="100vw" eager={i === 0} />,
        title: <Fit cap={26} phone={50}>{p.name}</Fit>,
      }))}>
        <h1 className="sr">Luxpackers: trips across India and abroad</h1>
      </Stage>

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

      <section className="section">
        <div className="sectionhead wrap"><h2>Where we go</h2><Link className="link" href="/destinations">All {places.length} destinations</Link></div>
        <ul className="blinds">
          {places.map((p) => (
            <li key={p.slug}>
              <Link href={`/destinations/${p.slug}`} prefetch={false} aria-label={p.name}>
                <Photo id={p.photo} sizes="(max-width: 900px) 100vw, 50vw" alt="" />
                <span className="thin">{p.name}</span>
                <span className="open"><Fit cap={27} phone={24}>{p.name}</Fit><span className="line">{p.summary}</span></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="section wrap">
        <div className="sectionhead"><h2>Popular trips</h2><Link className="link" href="/trips">All {trips.length} trips</Link></div>
        <nav className="chips" aria-label="Trips by type">{chips.map(([href, label]) => <Link key={href} href={href} prefetch={false}>{label}</Link>)}</nav>
        <div className="trips">{by(trips, picks).map((t) => <TripCard key={t.id} trip={t} />)}</div>
      </section>

      <section className="how wrap">
        <h2>How it works</h2>
        <ol>{steps.map((s) => <li key={s.title}><h3>{s.title}</h3><p>{s.text}</p></li>)}</ol>
      </section>

      <Wild />

      <section className="voices">
        <div className="wrap">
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
        <div className="tales">
          {stories.slice(0, 3).map((s) => (
            <Link key={s.slug} href={`/stories/${s.slug}`} prefetch={false}>
              <div className="frame"><Photo id={s.photo} sizes="(max-width: 760px) 100vw, 58vw" /></div>
              <h3>{s.title}</h3><p>{s.summary}</p>
            </Link>
          ))}
        </div>
      </section>

      <Link className="shout" href="/contact"><span className="wrap"><Fit cap={24}>Where to?</Fit><span className="line">Tell us the idea. A person on our team will reply.</span></span></Link>
    </>
  );
}
