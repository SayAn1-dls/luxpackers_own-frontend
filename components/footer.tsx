import Link from "next/link";
import { site } from "@/lib/site";

const groups = [
  { title: "Travel", links: [["/destinations", "Destinations"], ["/trips", "Trips"], ["/group-trips", "Group trips"], ["/experiences", "Luxperiences"], ["/stories", "Travel stories"], ["/tips", "Travel tips"]] },
  { title: "Company", links: [["/about", "About"], ["/internship", "Become a Luxplorer"], ["/privacy-policy", "Privacy policy"], ["/terms-and-conditions", "Terms and conditions"], ["/refund-policy", "Refund policy"], ["/photo-credits", "Photo credits"]] },
  { title: "Get in touch", links: [["/contact", "Plan a trip"], ["/support", "Support"], ["/report-an-issue", "Report an issue"]] },
];

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="cols">
          <div>
            <img src="/brand/logo-light.png" width={480} height={204} alt="Luxpackers" loading="lazy" />
            <p style={{ marginTop: 20 }}><a href={`mailto:${site.email}`}>{site.email}</a><br /><a href={`tel:${site.phone.replace(/\s/g, "")}`}>{site.phone}</a></p>
          </div>
          {groups.map((g) => (
            <div key={g.title}>
              <h2>{g.title}</h2>
              <ul>{g.links.map(([href, label]) => <li key={href}><Link href={href} prefetch={false}>{label}</Link></li>)}</ul>
            </div>
          ))}
        </div>
        <div className="end">
          <span>© Luxpackers 2026. Made in India.</span>
          <span style={{ display: "flex", gap: 20 }}>
            <a href={site.instagram} rel="noopener">Instagram</a><a href={site.facebook} rel="noopener">Facebook</a><a href={site.x} rel="noopener">X</a>
          </span>
        </div>
      </div>
    </footer>
  );
}
