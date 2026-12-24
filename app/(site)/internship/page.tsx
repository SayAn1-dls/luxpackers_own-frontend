import type { Metadata } from "next";
import { EnquiryForm } from "@/components/enquiry-form";

export const metadata: Metadata = { title: "Become a Luxplorer", description: "Our internship for people who like making travel content. Tell us what you enjoy and when you are free.", alternates: { canonical: "/internship" } };
export default function Page() {
  return (
    <div className="wrap formpage">
      <div><h1>Become a Luxplorer</h1><p className="lead" style={{ marginTop: 20 }}>Our internship for people who like making travel content. Tell us what you enjoy and when you are free.</p><p className="small quiet" style={{ marginTop: 24 }}>You need to be 16 or older. Travel costs for outdoor shoots are covered.</p></div>
      <EnquiryForm kind="internship" messageLabel="Why would you like to join us?" submit="Send application" />
    </div>
  );
}
