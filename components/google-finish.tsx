"use client";

import { useEffect, useRef } from "react";

/** Google returns its answer after the # in the address, which only the browser can read. */
export function GoogleFinish() {
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const answer = new URLSearchParams(window.location.hash.slice(1));
    window.history.replaceState(null, "", window.location.pathname);
    const token = answer.get("id_token");
    if (!token) return window.location.replace(answer.get("error") === "access_denied" ? "/login" : "/login?problem=google");
    fetch("/auth/google/finish", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token }) })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(({ next }) => window.location.replace(next), () => window.location.replace("/login?problem=google"));
  }, []);
  return null;
}
