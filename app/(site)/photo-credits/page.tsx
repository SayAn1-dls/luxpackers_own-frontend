import type { Metadata } from "next";
import photos from "@/content/photos.json";

export const metadata: Metadata = { title: "Photo credits", description: "The photographers behind the pictures on this site." };
export default function Credits() {
  return (
    <div className="wrap">
      <header className="pagehead"><h1>Photo credits</h1><p className="lead">Every picture on this site is a real photograph of the place it shows. Thank you to the people who took them. Images were resized and may be cropped on the page.</p></header>
      <ul className="ticks">{Object.entries(photos).map(([id, p]) => (
        <li key={id}><a className="link" href={p.source}>{p.alt}</a><br /><span className="small quiet">{p.author}, {p.licenseUrl ? <a href={p.licenseUrl}>{p.license}</a> : p.license}, via Wikimedia Commons</span></li>))}</ul>
    </div>
  );
}
