import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/page-head";
import { Photo } from "@/components/photo";
import { stories } from "@/content/stories";

export const metadata: Metadata = { title: "Travel stories", description: "Practical reading on when to go, how to split your days and what to expect.", alternates: { canonical: "/stories" } };

export default function Stories() {
  return (
    <div className="wrap">
      <PageHead title="Travel stories" poster><p className="lead">Practical reading: when to go, how to split your days and what to expect. For quick advice, see our <Link href="/tips">travel tips</Link>.</p></PageHead>
      <div className="rows">{stories.map((s) => (
        <article key={s.slug}>
          <div className="frame r32"><Photo id={s.photo} sizes="(max-width: 760px) 100vw, 45vw" /></div>
          <div><p className="small quiet">{s.topic}</p><h2>{s.title}</h2><p>{s.summary}</p><p><Link className="link" href={`/stories/${s.slug}`} prefetch={false} aria-label={`Read ${s.title}`}>Read the story</Link></p></div>
        </article>))}</div>
    </div>
  );
}
