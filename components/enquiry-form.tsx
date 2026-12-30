"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { budgetBases, occasions, tripTypes } from "@/lib/trip-brief";
import { Fit } from "./fit";
import { loadMe } from "./viewer";

type Kind = "trip" | "support" | "issue" | "internship";
type Props = {
  kind: Kind; months?: string[]; places?: string[]; trips?: { slug: string; name: string }[];
  trip?: { slug: string; name: string; days: number }; messageLabel?: string; messageHint?: string; submit?: string;
};
type Errors = Record<string, string>;
const base = ["name", "email", "trip", "destination", "travelMonth", "travellers", "message"];

export function EnquiryForm({ kind, months = [], places = [], trips = [], trip, messageLabel = "Anything else we should know?", messageHint, submit = "Send my trip query" }: Props) {
  const form = useRef<HTMLFormElement>(null);
  const key = useRef("");
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [reference, setReference] = useState("");
  const [thanks, setThanks] = useState({ name: "", place: "" });
  const done = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fill = (name: string, value: string | null | undefined) => {
      const input = form.current?.elements.namedItem(name);
      if (value && (input instanceof HTMLInputElement || input instanceof HTMLSelectElement) && !input.value) input.value = value;
    };
    const q = new URLSearchParams(location.search);
    fill("trip", q.get("trip")); fill("destination", q.get("destination")); fill("travelMonth", q.get("month")); fill("travellers", q.get("people"));
    const date = form.current?.elements.namedItem("travelDate");
    if (date instanceof HTMLInputElement) date.min = new Date().toLocaleDateString("en-CA");
    loadMe().then((me) => { fill("name", me?.name); fill("email", me?.email); });
  }, []);
  useEffect(() => { if (reference) done.current?.focus(); }, [reference]);
  useEffect(() => { form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(); }, [errors]); // the first mistake on the page

  /** Solo and couple already say how many people are going. */
  function countPeople(type: string) {
    const input = form.current?.elements.namedItem("travellers");
    const people = { Solo: "1", Couple: "2" }[type];
    if (people && input instanceof HTMLInputElement) input.value = people;
  }

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    const value = (name: string) => String(data.get(name) ?? "").trim();
    const details: Record<string, string> = {};
    for (const name of new Set(data.keys())) {
      if (!base.includes(name) && name !== "consent" && name !== "website") {
        const joined = data.getAll(name).map(String).filter(Boolean).join(", ");
        if (joined && !(name === "budgetFor" && !value("budget"))) details[name] = joined;
      }
    }
    key.current ||= crypto.randomUUID(); // the same key is reused if this has to be sent again
    setBusy(true); setErrors({});
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientKey: key.current, kind, name: value("name"), email: value("email"),
          trip: trip?.slug ?? value("trip"), destination: value("destination"), travelMonth: value("travelMonth"),
          ...(value("travellers") && { travellers: value("travellers") }),
          message: value("message"), details, consent: data.get("consent") === "on", website: value("website"),
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (res.ok) {
        setThanks({ name: value("name").split(" ")[0], place: trip?.name || trips.find((t) => t.slug === value("trip"))?.name || value("destination") });
        setReference(body.reference); return;
      }
      setErrors({ ...(body.fields ?? {}), form: body.error ?? "Something went wrong. Please try again." });
    } catch {
      setErrors({ form: "You seem to be offline. Nothing was lost: please try again when you are connected." });
    } finally { setBusy(false); }
  }

  if (reference) {
    return (
      <div className="thanks" ref={done} tabIndex={-1} role="status">
        <h2><Fit cap={30} phone={44}>Got it</Fit></h2>
        {kind === "trip" && <p>Hey {thanks.name}, thanks for reaching out to Luxpackers{thanks.place ? ` about ${thanks.place}` : ""}.</p>}
        <p>Your reference is <strong>{reference}</strong>. {kind === "trip" ? "A travel expert has your answers and will email you to talk through the plan." : "Our team will reply by email."}</p>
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
      {kind === "trip" && <>
        <h3>Your trip</h3>
        {!trip && trips.length > 0 && field("trip", "Trip to customise", (p) => (
          <select {...p}><option value="">None, start fresh</option>{trips.map((t) => <option key={t.slug} value={t.slug}>{t.name}</option>)}</select>))}
        {!trip && field("destination", "Where to?", (p) => (
          <select {...p}><option value="">Open to ideas</option>{places.map((x) => <option key={x}>{x}</option>)}</select>))}
        {field("tripType", "Trip type", (p) => (
          <select {...p} onChange={(e) => countPeople(e.target.value)} required><option value="">Choose</option>{tripTypes.map((x) => <option key={x}>{x}</option>)}</select>))}
        {field("travellers", "How many people?", (p) => <input {...p} type="number" min={1} max={99} inputMode="numeric" required />)}
        {field("travelDate", "Travel date, if you have one", (p) => <input {...p} type="date" />)}
        {field("travelMonth", "Or just the month", (p) => (
          <select {...p}><option value="">Flexible</option>{months.map((m) => <option key={m}>{m}</option>)}</select>))}
        {field("days", "Number of days", (p) => <input {...p} type="number" min={1} max={60} inputMode="numeric" defaultValue={trip?.days} required />)}
        {field("occasion", "Special event during the trip", (p) => (
          <select {...p}><option value="">None</option>{occasions.map((x) => <option key={x}>{x}</option>)}</select>))}
        {field("places", "Preferred locations", (p) => <input {...p} maxLength={160} placeholder="Any places you already have in mind" />, false)}
        {field("budget", "Expected budget in ₹, without flights", (p) => <input {...p} inputMode="numeric" maxLength={20} placeholder="60,000" />)}
        {field("budgetFor", "Budget is for", (p) => <select {...p}>{budgetBases.map((x) => <option key={x}>{x}</option>)}</select>)}
        {field("departureCity", "Departure city", (p) => <input {...p} maxLength={80} required />)}
        {field("arrivalCity", "Arrival city", (p) => <input {...p} maxLength={80} />)}
        <h3>Your details</h3>
      </>}
      {field("name", "Full name", (p) => <input {...p} autoComplete="name" maxLength={120} required />)}
      {field("email", "Email", (p) => <input {...p} type="email" autoComplete="email" maxLength={254} required />)}
      {(kind === "support" || kind === "issue") && field("subject", "Subject", (p) => <input {...p} maxLength={160} />)}
      {kind === "internship" && <Internship field={field} />}
      {field("message", messageLabel, (p) => <textarea {...p} maxLength={4000} placeholder={messageHint} required={kind !== "trip"} />, false)}
      <div className="hp" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <div>
        <label className="check"><input type="checkbox" name="consent" /> <span>You may contact me about this by email. See the <Link href="/privacy-policy">privacy policy</Link>.</span></label>
        {errors.consent && <p className="error">{errors.consent}</p>}
      </div>
      {errors.form && <p className="notice bad" role="alert">{errors.form}</p>}
      <div><button className="button" disabled={busy}>{busy ? "Sending…" : submit}</button></div>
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
      {field("heardFrom", "How did you hear about this?", pick(["Instagram", "Friend", "College group", "Other"]))}
    </>
  );
}
