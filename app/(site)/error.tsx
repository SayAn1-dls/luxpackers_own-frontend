"use client";
import { site } from "@/lib/site";
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return <div className="wrap"><header className="pagehead"><h1>Something went wrong on our side</h1><p className="lead">Please try again. If it keeps happening, email us at {site.email}.</p></header><button className="button" onClick={reset}>Try again</button></div>;
}
