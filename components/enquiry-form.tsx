"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { site } from "@/lib/site";
import { loadMe } from "./viewer";

type Kind = "trip" | "support" | "issue" | "internship";
type Props = {
  kind: Kind; months?: string[]; places?: string[]; trips?: { slug: string; name: string }[];
  trip?: { slug: string; name: string }; messageLabel?: string; messageHint?: string; submit?: string;
};
type Errors = Record<string, string>;
const base = ["name", "email", "phone", "trip", "destination", "travelMonth", "travellers", "message"];

export function EnquiryForm({ kind, months = [], places = [], trips = [], trip, messageLabel = "What do you have in mind?", messageHint, submit = "Send enquiry" }: Props) {
  const form = useRef<HTMLFormElement>(null);
  const key = useRef("");
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [reference, setReference] = useState("");
  const done = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fill = (name: string, value: string | null | undefined) => {
      const input = form.current?.elements.namedItem(name);
      if (value && (input instanceof HTMLInputElement || input instanceof HTMLSelectElement) && !input.value) input.value = value;
    };
    const q = new URLSearchParams(location.search);
    fill("trip", q.get("trip")); fill("destination", q.get("destination")); fill("travelMonth", q.get("month")); fill("travellers", q.get("people"));
    loadMe().then((me) => { fill("name", me?.name); fill("email", me?.email); fill("phone", me?.phone); });
  }, []);
  useEffect(() => { if (reference) done.current?.focus(); }, [reference]);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    const value = (name: string) => String(data.get(name) ?? "").trim();
    const details: Record<string, string> = {};
    for (const name of new Set(data.keys())) {
      if (!base.includes(name) && name !== "consent" && name !== "website") {
        const joined = data.getAll(name).map(String).filter(Boolean).join(", ");
        if (joined) details[name] = joined;
      }
    }
    key.current ||= crypto.randomUUID(); // the same key is reused if this has to be sent again
    setBusy(true); setErrors({});
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientKey: key.current, kind, name: value("name"), email: value("email"), phone: value("phone"),
          trip: trip?.slug ?? value("trip"), destination: value("destination"), travelMonth: value("travelMonth"),
          ...(value("travellers") && { travellers: value("travellers") }),
          message: value("message"), details, consent: data.get("consent") === "on", website: value("website"),
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (res.ok) { setReference(body.reference); return; }
      setErrors({ ...(body.fields ?? {}), form: body.error ?? "Something went wrong. Please try again." });
      const firstBad = Object.keys(body.fields ?? {})[0];
      const target = firstBad && form.current?.elements.namedItem(firstBad);
      if (target instanceof HTMLElement) target.focus();
    } catch {
      setErrors({ form: "You seem to be offline. Nothing was lost: please try again when you are connected." });
    } finally { setBusy(false); }
  }

  if (reference) {
    return (
      <div className="thanks" ref={done} tabIndex={-1} role="status">
        <h2>Thank you. We have it.</h2>
        <p>Your reference is <strong>{reference}</strong>. {kind === "trip" ? "A member of our team will contact you to talk through the plan." : "Our team will get back to you."}</p>
        <p><Link className="link" href="/trips">Keep browsing trips</Link></p>
      </div>
    );
  }

  const field = (name: string, label: string, input: (props: { id: string; name: string; "aria-invalid"?: true; "aria-describedby"?: string }) => React.ReactNode, half = true) => {
    const id = `${kind}-${name}`;
    return (
      <div className={`field${half ? " half" : ""}`}>
        <label htmlFor={id}>{label}</label>
        {input({ id, name, ...(errors[name] && { "aria-invalid": true as const, "aria-describedby": `${id}-e` }) })}
        {errors[name] && <p className="error" id={`${id}-e`}>{errors[name]}</p>}
      </div>
    );
  };
  return (
    <form className="form" ref={form} onSubmit={send} noValidate>
      {field("name", "Full name", (p) => <input {...p} autoComplete="name" maxLength={120} required />)}
      {field("email", "Email", (p) => <input {...p} type="email" autoComplete="email" maxLength={254} required />)}
      {field("phone", kind === "trip" ? "WhatsApp number" : "Phone (optional)", (p) => <input {...p} type="tel" autoComplete="tel" maxLength={24} required={kind === "trip"} />, true)}
      {kind === "trip" && field("travellers", "Travellers", (p) => <input {...p} type="number" min={1} max={99} inputMode="numeric" />)}
      {kind === "trip" && !trip && trips.length > 0 && field("trip", "Trip", (p) => (
        <select {...p}><option value="">Not decided yet</option>{trips.map((t) => <option key={t.slug} value={t.slug}>{t.name}</option>)}</select>))}
      {kind === "trip" && !trip && field("destination", "Where to?", (p) => (
        <select {...p}><option value="">Open to ideas</option>{places.map((x) => <option key={x}>{x}</option>)}</select>))}
      {kind === "trip" && field("travelMonth", "When?", (p) => (
        <select {...p}><option value="">Flexible</option>{months.map((m) => <option key={m}>{m}</option>)}</select>), false)}
      {(kind === "support" || kind === "issue") && field("subject", "Subject", (p) => <input {...p} maxLength={160} />)}
      {kind === "internship" && <Internship field={field} />}
      {field("message", messageLabel, (p) => <textarea {...p} maxLength={4000} placeholder={messageHint} required />, false)}
      <div className="hp" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <div>
        <label className="check"><input type="checkbox" name="consent" /> <span>You may contact me about this by email, phone or WhatsApp. See the <Link href="/privacy-policy">privacy policy</Link>.</span></label>
        {errors.consent && <p className="error">{errors.consent}</p>}
      </div>
      {errors.form && <p className="notice bad" role="alert">{errors.form}</p>}
      <div><button className="button" disabled={busy}>{busy ? "Sending…" : submit}</button></div>
      {kind === "trip" && <p className="small quiet">Prefer to talk? Call <a href={`tel:${site.phone.replace(/\s/g, "")}`}>{site.phone}</a>.</p>}
    </form>
  );
}

type FieldFn = (name: string, label: string, input: (p: { id: string; name: string }) => React.ReactNode, half?: boolean) => React.ReactNode;
function Internship({ field }: { field: FieldFn }) {
  const pick = (options: string[]) => function Pick(p: { id: string; name: string }) {
    return <select {...p}><option value="">Choose</option>{options.map((o) => <option key={o}>{o}</option>)}</select>;
  };
  return (
    <>
      {field("age", "Age", (p) => <input {...p} type="number" min={16} max={80} inputMode="numeric" />)}
      {field("city", "City and state", (p) => <input {...p} maxLength={120} />)}
      {field("instagram", "Instagram handle", (p) => <input {...p} maxLength={80} />)}
      {field("portfolio", "Portfolio or sample link", (p) => <input {...p} type="url" maxLength={300} />, false)}
      <fieldset className="field"><legend>What are you confident in?</legend>
        {["Voiceover", "Acting or screen presence", "Outdoor shoots", "None yet, ready to learn"].map((s) => (
          <label className="check" key={s} style={{ fontWeight: 400, padding: "6px 0" }}><input type="checkbox" name="skills" value={s} /> <span>{s}</span></label>))}
      </fieldset>
      {field("camera", "Comfortable on camera?", pick(["Yes", "No"]))}
      {field("outdoor", "Comfortable with outdoor shoots and travel?", pick(["Yes", "No"]))}
      {field("reelIdea", "Your hook for a reel about a day in your city", (p) => <textarea {...p} maxLength={1200} />, false)}
      {field("availability", "College, job or anything that affects your availability", (p) => <input {...p} maxLength={300} />, false)}
      {field("contactBy", "Best way to reach you", pick(["WhatsApp", "Email", "Phone call"]))}
      {field("heardFrom", "How did you hear about this?", pick(["Instagram", "Friend", "College group", "Other"]))}
    </>
  );
}
