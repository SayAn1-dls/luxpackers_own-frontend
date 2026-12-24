import type { Metadata } from "next";
import { tips } from "@/content/stories";

export const metadata: Metadata = { title: "Travel tips", description: "Short, practical advice for smoother journeys.", alternates: { canonical: "/tips" } };
export default function Tips() {
  return (
    <div className="wrap">
      <header className="pagehead"><h1>Travel tips</h1><p className="lead">Short, practical advice for smoother journeys.</p></header>
      <ul className="tips">{tips.map((t) => <li key={t.title}><h2 style={{ fontSize: 25 }}>{t.title}</h2><p>{t.text}</p></li>)}</ul>
    </div>
  );
}
