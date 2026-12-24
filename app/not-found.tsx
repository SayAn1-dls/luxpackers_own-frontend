import Link from "next/link";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { PageHead } from "@/components/page-head";

export const metadata = { title: "Page not found" };
export default function NotFound() {
  return <><Header /><main id="main" className="wrap"><PageHead title="This road does not go anywhere" tone="red"><p className="lead">The page has moved or never existed. These ones are real.</p></PageHead><p style={{ display: "flex", gap: 16, flexWrap: "wrap" }}><Link className="button" href="/trips">See trips</Link><Link className="button plain" href="/destinations">See destinations</Link></p></main><Footer /></>;
}
