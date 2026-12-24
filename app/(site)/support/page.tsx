import type { Metadata } from "next";
import { EnquiryForm } from "@/components/enquiry-form";

export const metadata: Metadata = { title: "Support", description: "Get help with an account, a booking, a payment or an upcoming journey.", alternates: { canonical: "/support" } };
export default function Page() {
  return (
    <div className="wrap formpage">
      <div><h1>How can we help?</h1><p className="lead" style={{ marginTop: 20 }}>Get help with an account, a booking, a payment or an upcoming journey.</p><p className="small quiet" style={{ marginTop: 24 }}>Please do not include passwords, OTPs, card numbers or UPI PINs. Booking references are fine.</p></div>
      <EnquiryForm kind="support" messageLabel="How can we help?" submit="Send request" />
    </div>
  );
}
