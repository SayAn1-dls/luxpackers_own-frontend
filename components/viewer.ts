"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export type Me = { name: string; email: string; phone: string; admin: boolean; saved: number[] } | null;

let pending: Promise<Me> | undefined;
const hinted = () => document.cookie.split("; ").includes("lp_signed_in=1");

export function loadMe(): Promise<Me> {
  // Visitors who are not signed in never cause a request.
  if (!hinted()) { pending = undefined; return Promise.resolve(null); }
  pending ??= fetch("/api/me", { cache: "no-store" })
    .then((r) => (r.ok ? (r.json() as Promise<Me>) : null))
    .catch(() => null)
    .then((me) => { if (!me) pending = undefined; return me; }); // an empty answer is not remembered
  return pending;
}

export function useMe() {
  const [me, setMe] = useState<Me>(null);
  const path = usePathname(); // signing in or out always ends on another page
  useEffect(() => {
    let live = true;
    loadMe().then((value) => live && setMe(value));
    return () => { live = false; };
  }, [path]);
  return me;
}
