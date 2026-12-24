import type { Metadata } from "next";
import { PageHead } from "@/components/page-head";
import { tips } from "@/content/stories";

export const metadata: Metadata = { title: "Travel tips", description: "Short, practical advice for smoother journeys.", alternates: { canonical: "/tips" } };
export default function Tips() {
  return (
    <div className="wrap">
      <PageHead title="Travel tips" poster tone="red"><p className="lead">Short, practical advice for smoother journeys.</p></PageHead>
      <ul className="tips">{tips.map((t) => <li key={t.title}><h2 style={{ fontSize: 25 }}>{t.title}</h2><p>{t.text}</p></li>)}</ul>
    </div>
  );
}
