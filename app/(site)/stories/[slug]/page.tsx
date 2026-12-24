import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Mosaic } from "@/components/mosaic";
import { PageHead } from "@/components/page-head";
import { stories } from "@/content/stories";

export const dynamicParams = false;
type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => stories.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const s = stories.find((x) => x.slug === slug);
  return s ? { title: s.title, description: s.summary, alternates: { canonical: `/stories/${s.slug}` }, openGraph: { type: "article", images: [`/photos/${s.photo}-1280.webp`] } } : {};
}

export default async function StoryPage({ params }: Props) {
  const { slug } = await params;
  const s = stories.find((x) => x.slug === slug);
  if (!s) notFound();
  return (
    <article className="wrap">
      <PageHead title={s.title} tone="red" crumb={{ href: "/stories", label: "Travel stories" }}><p className="lead">{s.summary}</p></PageHead>
      <Mosaic photos={[s.photo]} />
      <div className="prose lead" style={{ marginTop: 48 }}>
        {s.body.map((b, i) => <div key={i}>{b.heading && <h2>{b.heading}</h2>}<p>{b.text}</p></div>)}
        <p style={{ marginTop: 48 }}><Link className="link" href={`/destinations/${s.destination}`}>See where this could take you</Link></p>
      </div>
    </article>
  );
}
