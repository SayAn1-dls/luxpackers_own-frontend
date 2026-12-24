export type Legal = { title: string; updated: string; intro: string; sections: { title: string; body: string }[] };

export const privacy: Legal = { title: "Privacy policy", updated: "24 December 2026",
  intro: "This policy explains what Luxpackers collects, why it is used and the choices available to you.",
  sections: [
    { title: "Information we collect", body: "Account details, contact information, the enquiries and support messages you send us, and the trips you save. If you sign in with Google we receive your name, email address and profile picture. We also keep a scrambled form of your network address with each enquiry, only to prevent abuse." },
    { title: "How it is used", body: "To reply to you, plan and operate your trip, provide support, prevent fraud and meet legal or accounting obligations." },
    { title: "Who we share it with", body: "Only the partners needed to run the service: hosting and database providers, travel suppliers for your trip, and WhatsApp, which carries the internal alert that tells our team about your enquiry. We do not sell personal data." },
    { title: "How long we keep it", body: "Records are kept only as long as needed for service, safety and legal obligations." },
    { title: "Cookies", body: "We use only the cookies needed to keep you signed in. There are no advertising cookies." },
    { title: "Your choices", body: "You may ask for access, correction or deletion of eligible personal data by writing to twv@luxpackers.com or using the Support page." },
  ] };

export const terms: Legal = { title: "Terms and conditions", updated: "12 July 2026",
  intro: "These terms govern use of the Luxpackers website and trip booking services.",
  sections: [
    { title: "Enquiries", body: "Sending an enquiry is free and does not reserve a place or commit you to a booking." },
    { title: "Bookings and availability", body: "A booking is confirmed only after the required payment is received and confirmation is issued. Prices, inclusions and availability are those shown for the selected departure at booking time." },
    { title: "Payment", body: "A deposit of 15% of the total booking cost is required to confirm a reservation. The balance is due no later than 20 days before travel. Bookings made less than 25 days before travel are payable in full." },
    { title: "Traveller responsibilities", body: "Travellers are responsible for accurate information, valid identification, visas, insurance, health requirements and timely arrival at agreed meeting points." },
    { title: "Changes", body: "Operational changes may be necessary for weather, safety, supplier or regulatory reasons. Luxpackers will communicate material changes and offer reasonable alternatives where possible." },
    { title: "Website use", body: "Users must not misuse the website, attempt unauthorised access, submit fraudulent information or interfere with service availability." },
  ] };

export const refunds: Legal = { title: "Refund and cancellation policy", updated: "12 July 2026",
  intro: "Refund eligibility depends on the trip's own cancellation terms, supplier commitments and the timing of the request.",
  sections: [
    { title: "More than 30 days before travel", body: "A full refund of payments made, minus non-refundable deposits, visa charges, airfare rules and operating costs." },
    { title: "20 to 30 days before travel", body: "A refund of 70% of the total booking cost, minus the same non-refundable items." },
    { title: "Less than 20 days before travel", body: "No refund is available." },
    { title: "How to cancel", body: "Send the request through the Support page from your booking account or registered email. The effective time is when Luxpackers receives it." },
    { title: "Approved refunds", body: "Returned to the original payment method where possible. Bank or payment-provider processing may take 7 to 14 business days after approval." },
    { title: "Trip-specific terms", body: "If a published trip shows stricter or more favourable terms, those terms apply to that booking." },
  ] };
