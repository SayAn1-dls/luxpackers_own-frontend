import Link from "next/link";
import type { ReactNode } from "react";
import { Fit } from "./fit";

/** The solid colour block that opens an inner page. `poster` stretches a short title across the page. */
export function PageHead({ title, poster = false, tone = "gold", crumb, children }: { title: string; poster?: boolean; tone?: "gold" | "red"; crumb?: { href: string; label: string }; children?: ReactNode }) {
  return (
    <header className={`pagehead ${tone}`}>
      {crumb && <p className="crumbs"><Link href={crumb.href}>{crumb.label}</Link></p>}
      <h1 className={poster ? "poster" : undefined}>{poster ? <Fit cap={11} phone={26}>{title}</Fit> : title}</h1>
      {children}
    </header>
  );
}
