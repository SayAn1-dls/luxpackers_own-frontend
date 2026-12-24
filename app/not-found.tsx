import Link from "next/link";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";

export const metadata = { title: "Page not found" };
export default function NotFound() {
  return <><Header /><main id="main" className="wrap"><header className="pagehead"><h1>This road does not go anywhere</h1><p className="lead">The page has moved or never existed. These ones are real.</p></header><p style={{ display: "flex", gap: 16, flexWrap: "wrap" }}><Link className="button" href="/trips">See trips</Link><Link className="button plain" href="/destinations">See destinations</Link></p></main><Footer /></>;
}
