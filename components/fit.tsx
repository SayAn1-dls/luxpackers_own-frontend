import type { CSSProperties } from "react";
import { fit } from "@/lib/fit";

/** Poster lettering that always spans its container: one line on wide screens, one word per line on phones. */
export function Fit({ children: text, cap = 24, phone = 44 }: { children: string; cap?: number; phone?: number }) {
  const wide = fit(text, cap);
  return (
    <span className="fit">
      {text.split(" ").map((word, i, all) => {
        const small = fit(word, phone);
        return <span key={i} style={{ "--d": wide.size, "--dw": `${wide.stretch}%`, "--m": small.size, "--mw": `${small.stretch}%` } as CSSProperties}>{word}{i < all.length - 1 && " "}</span>;
      })}
    </span>
  );
}
