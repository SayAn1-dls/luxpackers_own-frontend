"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";

export type Slide = { slug: string; name: string; photo: ReactNode; title: ReactNode };
const HOLD = 5000;

export function Stage({ slides, children }: { slides: Slide[]; children: ReactNode }) {
  const [[now, before], show] = useState([0, -1]);
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);
  const touched = useRef(false);

  // The other photos are fetched only once the first one has had its moment.
  useEffect(() => {
    const t = setTimeout(() => { setReady(true); if (!touched.current) setPlaying(!matchMedia("(prefers-reduced-motion: reduce)").matches); }, 1500);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => { if (!document.hidden) show(([n]) => [(n + 1) % slides.length, n]); }, HOLD);
    return () => clearInterval(t);
  }, [playing, slides.length]);
  const choose = (i: number) => { touched.current = true; setReady(true); setPlaying(false); if (i !== now) show([i, now]); };

  return (
    <section className="stage" aria-label="Featured destinations">
      {slides.map((s, i) => (i === 0 || ready) && (
        <div key={s.slug} className={`slide${i === now ? " on" : i === before ? " under" : ""}${before < 0 ? " first" : ""}`} inert={i !== now}>
          {s.photo}
          <Link className="name" href={`/destinations/${s.slug}`} prefetch={false}>{s.title}</Link>
        </div>
      ))}
      <div className="stagetop">{children}</div>
      <div className="picker">
        {slides.map((s, i) => <button key={s.slug} type="button" aria-pressed={i === now} onClick={() => choose(i)}>{s.name}</button>)}
        <button type="button" className="pause" onClick={() => { touched.current = true; setReady(true); setPlaying(!playing); }}>{playing ? "Pause" : "Play"}</button>
      </div>
    </section>
  );
}
