import type { Legal } from "@/content/legal";
export function LegalPage({ doc }: { doc: Legal }) {
  return (
    <div className="wrap"><header className="pagehead"><h1>{doc.title}</h1><p className="lead">{doc.intro}</p><p className="small quiet" style={{ marginTop: 16 }}>Updated {doc.updated}</p></header>
      <div className="prose">{doc.sections.map((s) => <section key={s.title}><h2>{s.title}</h2><p>{s.body}</p></section>)}</div></div>
  );
}
