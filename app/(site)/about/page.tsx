import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/page-head";
import { Photo } from "@/components/photo";

export const metadata: Metadata = { title: "About", description: "Who Luxpackers is and how we plan a trip.", alternates: { canonical: "/about" } };
const blocks = [
  { title: "What we do", photo: "bali-temple", text: "We curate trips within India and abroad, group departures and single experiences worth travelling for. Every trip we publish has a day-by-day plan and a clear list of what is and is not included." },
  { title: "How we work", photo: "chandratal", text: "We work with local partners we trust, check the practical details ourselves and keep you informed from the first call until you are home." },
  { title: "What we promise", photo: "istanbul", text: "Clear communication, careful handling of your details, and a person to speak to whenever plans need attention." },
];
export default function About() {
  return (
    <div className="wrap">
      <PageHead title="Travel thoughtfully. Remember it forever." tone="red"><p className="lead">Luxpackers designs considered journeys: dependable planning, meaningful local experiences and personal support.</p></PageHead>
      <ul className="rows">{blocks.map((b) => <li key={b.title}><div className="frame r32"><Photo id={b.photo} sizes="(max-width: 760px) 100vw, 45vw" /></div><div><h2>{b.title}</h2><p>{b.text}</p></div></li>)}</ul>
      <p style={{ marginTop: 40 }}><Link className="button" href="/contact">Plan a trip with us</Link></p>
    </div>
  );
}
