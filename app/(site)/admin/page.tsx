import Link from "next/link";
import { after } from "next/server";
import { retryAlerts, signOut, updateEnquiry } from "@/app/actions";
import { ActionForm } from "@/components/action-form";
import { env } from "@/lib/env";
import { requireAdmin } from "@/lib/session";
import { userDb } from "@/lib/supabase";
import { hasBrief, tripBrief } from "@/lib/trip-brief";
import { deliverAlerts } from "@/lib/whatsapp";

export const metadata = { title: "Enquiry inbox", robots: { index: false } };
const statuses = [["new", "New"], ["contacted", "Contacted"], ["planning", "Planning"], ["won", "Booked"], ["closed", "Closed"]] as const;
const kinds: Record<string, string> = { trip: "Trip", support: "Support", issue: "Issue", internship: "Internship" };
const PAGE = 30;

type Row = {
  id: string; reference: string; kind: string; name: string; email: string; phone: string; destination: string; travel_month: string;
  travellers: number | null; message: string; details: Record<string, string>; status: string; created_at: string; user_id: string | null;
  trip: { name: string } | null; desk: { note: string; alert_status: string; alert_error: string } | null;
};
const when = (iso: string) => new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });
/** A ten-digit number typed in India needs the country code before WhatsApp can open it. */
const chat = (phone: string) => { const d = phone.replace(/\D/g, "").replace(/^0+/, ""); return `https://wa.me/${d.length === 10 ? `91${d}` : d}`; };

export default async function Admin({ searchParams }: { searchParams: Promise<{ status?: string; page?: string }> }) {
  await requireAdmin();
  after(() => deliverAlerts().catch((e) => console.error("alerts", e))); // opening the inbox also retries alerts that are due
  const query = await searchParams;
  const status = statuses.find(([s]) => s === query.status)?.[0];
  const page = Math.max(1, Math.min(1000, Number.parseInt(query.page ?? "1", 10) || 1));
  let request = (await userDb()).from("enquiries")
    .select("*, trip:trips(name), desk:enquiry_desk(note,alert_status,alert_error)", { count: "estimated" })
    .order("created_at", { ascending: false }).range((page - 1) * PAGE, page * PAGE);
  if (status) request = request.eq("status", status);
  const { data, error } = await request;
  if (error) throw new Error(`Inbox: ${error.message}`);
  const more = data.length > PAGE;
  const rows = data.slice(0, PAGE) as unknown as Row[];
  const href = (p: number) => `/admin?${new URLSearchParams({ ...(status && { status }), page: String(p) })}`;
  return (
    <div className="wrap">
      <header className="pagehead"><h1>Enquiry inbox</h1><form action={signOut}><button className="textbutton">Sign out</button></form></header>
      {!env.whatsapp && <p className="notice" style={{ marginBottom: 32 }}>WhatsApp alerts are not connected yet. Enquiries are saved here, and waiting alerts will be sent once it is connected.</p>}
      <nav className="tabs" aria-label="Filter by status">
        <Link href="/admin" aria-current={!status ? "page" : undefined}>All</Link>
        {statuses.map(([s, label]) => <Link key={s} href={`/admin?status=${s}`} aria-current={status === s ? "page" : undefined}>{label}</Link>)}
        {env.whatsapp && <form action={retryAlerts}><button className="textbutton">Send unsent alerts</button></form>}
      </nav>
      {rows.length === 0 && <div className="empty"><h2>No enquiries here</h2><p>New ones appear as soon as they are sent.</p></div>}
      {rows.map((e) => (
        <details className="record" key={e.id}>
          <summary><span><strong>{e.name}</strong><br /><span className="small quiet">{e.email}</span></span><span>{e.trip?.name || e.destination || kinds[e.kind]}</span><span className="small quiet">{when(e.created_at)}</span><span className={`status ${e.status}`}>{statuses.find(([s]) => s === e.status)?.[1]}</span></summary>
          <div className="open">
            <div>
              <p className="message">{e.message}</p>
              <dl>
                <div><dt>Reference</dt><dd>{e.reference}</dd></div><div><dt>Type</dt><dd>{kinds[e.kind]}</dd></div>
                {e.phone && <div><dt>Phone</dt><dd>{e.phone}</dd></div>}
                {(hasBrief(e.kind, e.details) ? tripBrief(e) : [
                  ...(e.travel_month ? [["When", e.travel_month]] : []), ...(e.travellers ? [["Travellers", String(e.travellers)]] : []), ...Object.entries(e.details),
                ]).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
                <div><dt>Account</dt><dd>{e.user_id ? "Signed in when sending" : "Guest"}</dd></div>
                <div><dt>WhatsApp alert</dt><dd>{e.desk?.alert_status}{e.desk?.alert_error ? `: ${e.desk.alert_error}` : ""}</dd></div>
              </dl>
              <p style={{ marginTop: 20, display: "flex", gap: 24 }}>{e.phone && <a className="link" href={chat(e.phone)} target="_blank" rel="noopener noreferrer">Reply on WhatsApp</a>}<a className="link" href={`mailto:${encodeURIComponent(e.email)}`}>Reply by email</a></p>
            </div>
            <ActionForm action={updateEnquiry} submit="Save">
              <input type="hidden" name="id" value={e.id} />
              <div className="field"><label htmlFor={`s-${e.id}`}>Status</label><select id={`s-${e.id}`} name="status" defaultValue={e.status}>{statuses.map(([s, label]) => <option key={s} value={s}>{label}</option>)}</select></div>
              <div className="field"><label htmlFor={`n-${e.id}`}>Private note</label><textarea id={`n-${e.id}`} name="note" defaultValue={e.desk?.note} maxLength={4000} /></div>
            </ActionForm>
          </div>
        </details>
      ))}
      <p style={{ marginTop: 28, display: "flex", gap: 24 }}>{page > 1 && <Link className="link" href={href(page - 1)}>Newer</Link>}{more && <Link className="link" href={href(page + 1)}>Older</Link>}</p>
    </div>
  );
}
