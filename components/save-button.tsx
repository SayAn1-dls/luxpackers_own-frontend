"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { loadMe } from "./viewer";

export function SaveButton({ tripId, name }: { tripId: number; name: string }) {
  const router = useRouter();
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => { loadMe().then((me) => setSaved(Boolean(me?.saved.includes(tripId)))); }, [tripId]);

  async function toggle() {
    const me = await loadMe();
    if (!me) { router.push(`/login?next=${encodeURIComponent(location.pathname)}`); return; }
    const next = !saved;
    setBusy(true); setSaved(next);
    const res = await fetch("/api/saved", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ tripId, saved: next }),
    }).catch(() => null);
    if (res?.ok) me.saved = next ? [...me.saved, tripId] : me.saved.filter((id) => id !== tripId);
    else setSaved(!next);
    setBusy(false);
  }
  return (
    <button className="save" type="button" aria-pressed={saved} disabled={busy} onClick={toggle} aria-label={`Save ${name}`}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.5h12v17l-6-4.6-6 4.6z" /></svg>
    </button>
  );
}
