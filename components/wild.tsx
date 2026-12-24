import Link from "next/link";
import type { CSSProperties } from "react";
import { fit, share } from "@/lib/fit";
import { Photo } from "./photo";

/** A photo seen through giant letters. Scrolling flies through the stem of the I until the photo fills the screen. */
export function Wild() {
  const wide = fit("Wild", 26), tall = fit("Wild", 48);
  const style = {
    "--d": wide.size, "--dw": `${wide.stretch}%`, "--dx": `${share("Wild", 1, wide)}%`,
    "--m": tall.size, "--mw": `${tall.stretch}%`, "--mx": `${share("Wild", 1, tall)}%`,
  } as CSSProperties;
  return (
    <section className="wild" style={style} aria-label="Tanzania">
      <div className="pin">
        <Photo id="tanzania" sizes="100vw" />
        <svg viewBox="0 0 100 40" aria-hidden="true">
          <mask id="wild" maskUnits="userSpaceOnUse" x="-200" y="-400" width="500" height="840">
            <rect x="-200" y="-400" width="500" height="840" fill="#fff" />
            <text x="0" y="20">WILD</text>
          </mask>
          <rect x="-200" y="-400" width="500" height="840" mask="url(#wild)" />
        </svg>
        <p><Link href="/destinations/tanzania" prefetch={false}>Meet the locals in Tanzania</Link></p>
      </div>
    </section>
  );
}
