import type { Metadata } from "next";
import { GoogleFinish } from "@/components/google-finish";

export const metadata: Metadata = { title: "Signing in", robots: { index: false } };

export default function GoogleReturn() {
  return <div className="auth"><h1>Signing you in</h1><p role="status">This takes a moment.</p><GoogleFinish /></div>;
}
