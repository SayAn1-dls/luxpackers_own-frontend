import type { Metadata } from "next";
import { EnquiryForm } from "@/components/enquiry-form";
import { getDestinations, getTrips } from "@/lib/catalogue";
import { nextMonths } from "@/lib/format";
import { site } from "@/lib/site";

export const revalidate = 3600;
export const metadata: Metadata = { title: "Plan a trip", description: "Tell us where you would like to go. A person on our team will reply.", alternates: { canonical: "/contact" } };

export default async function Contact() {
  const [places, trips] = await Promise.all([getDestinations(), getTrips()]);
  return (
    <div className="wrap formpage">
      <div>
        <h1>Tell us where you would like to go</h1>
        <p className="lead" style={{ marginTop: 20 }}>Answer a few questions and a travel expert will plan the trip around you. A person on our team reads every query and replies by email.</p>
        <ul className="contactlist">
          <li><span>Email</span><a className="link" href={`mailto:${site.email}`}>{site.email}</a></li>
        </ul>
      </div>
      <EnquiryForm kind="trip" months={nextMonths()} places={places.map((p) => p.name)} trips={trips.map(({ slug, name }) => ({ slug, name }))} />
    </div>
  );
}
