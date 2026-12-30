import Link from "next/link";
import { signOut, updateProfile } from "@/app/actions";
import { ActionForm } from "@/components/action-form";
import { TripCard, type CardTrip } from "@/components/trip-card";
import { day } from "@/lib/format";
import { requireViewer } from "@/lib/session";
import { userDb } from "@/lib/supabase";
import { hasBrief, tripBrief } from "@/lib/trip-brief";

export const metadata = { title: "My account", robots: { index: false } };
const words: Record<string, string> = { new: "Received", contacted: "In touch", planning: "Planning", won: "Booked", closed: "Closed" };

export default async function Account() {
  const viewer = await requireViewer("/account");
  const db = await userDb();
  const [enquiries, saved] = await Promise.all([
    db.from("enquiries").select("id,reference,kind,destination,travellers,travel_month,details,message,status,created_at,trip:trips(name)").eq("user_id", viewer.id).order("created_at", { ascending: false }).limit(50),
    db.from("saved_trips").select("trip:trips(id,slug,name,route,nights,price_inr,photo)").eq("user_id", viewer.id).order("created_at", { ascending: false }),
  ]);
  if (enquiries.error || saved.error) throw new Error("Account data could not be loaded");
  const trips = saved.data.flatMap((s) => (s.trip ? [s.trip as unknown as CardTrip] : []));
  return (
    <div className="wrap">
      <header className="pagehead"><h1>Hello{viewer.full_name ? `, ${viewer.full_name.split(" ")[0]}` : ""}</h1>
        <form action={signOut}><button className="textbutton">Sign out</button></form></header>
      <div className="split">
        <section><h2>Your enquiries</h2>
          {enquiries.data.length === 0 ? <div className="empty"><h3>Nothing yet</h3><p>When you send us an enquiry while signed in, you can follow it here.</p><Link className="button" href="/contact">Plan a trip</Link></div>
            : <ul>{enquiries.data.map((e) => (
              <li className="record" key={e.id}>
                <p><strong style={{ fontWeight: 500 }}>{(e.trip as unknown as { name: string } | null)?.name || e.destination || (e.kind === "trip" ? "Trip enquiry" : e.kind === "internship" ? "Internship application" : "Support request")}</strong> <span className="status">{words[e.status]}</span></p>
                <p className="small quiet">{e.reference}, {day(e.created_at)}</p>
                {hasBrief(e.kind, e.details) && <dl>{tripBrief(e).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
                <p className="message">{e.message}</p>
              </li>))}</ul>}
        </section>
        <section><h2>Your details</h2><p className="small quiet" style={{ marginBottom: 20 }}>{viewer.email}</p>
          <ActionForm action={updateProfile} submit="Save details">
            <div className="field"><label htmlFor="name">Full name</label><input id="name" name="name" defaultValue={viewer.full_name} autoComplete="name" maxLength={120} required /></div>
          </ActionForm>
        </section>
      </div>
      <section className="section"><h2 className="blocktitle">Saved trips</h2>
        {trips.length ? <div className="trips">{trips.map((t) => <TripCard key={t.id} trip={t} />)}</div> : <p>Tap the bookmark on any <Link href="/trips">trip</Link> to keep it here.</p>}
      </section>
    </div>
  );
}
