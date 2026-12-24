import type { Metadata } from "next";
import { EnquiryForm } from "@/components/enquiry-form";

export const metadata: Metadata = { title: "Report an issue", description: "Tell us what went wrong on the website and where you saw it.", alternates: { canonical: "/report-an-issue" } };
export default function Page() {
  return (
    <div className="wrap formpage">
      <div><h1>Report an issue</h1><p className="lead" style={{ marginTop: 20 }}>Tell us what went wrong on the website and where you saw it.</p><p className="small quiet" style={{ marginTop: 24 }}>Please do not include passwords, OTPs, card numbers or UPI PINs. Booking references are fine.</p></div>
      <EnquiryForm kind="issue" messageLabel="What happened?" submit="Send report" />
    </div>
  );
}
