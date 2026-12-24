import "server-only";

// Every credential lives here, on the server. Nothing uses the NEXT_PUBLIC_ prefix,
// so nothing in this file can end up in the JavaScript sent to a visitor.
function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is missing. Copy .env.example to .env.local and fill it in.`);
  return value;
}

export const env = {
  get siteUrl() {
    return (process.env.SITE_URL || "http://localhost:3000").replace(/\/$/, "");
  },
  get supabaseUrl() {
    return required("SUPABASE_URL");
  },
  get supabasePublishableKey() {
    return required("SUPABASE_PUBLISHABLE_KEY");
  },
  get supabaseSecretKey() {
    return required("SUPABASE_SECRET_KEY");
  },
  /** Public by design: Google shows it in the address of its own sign-in page. */
  get googleClientId() {
    return process.env.GOOGLE_CLIENT_ID || "";
  },
  get ipHashSecret() {
    return required("IP_HASH_SECRET");
  },
  get cronSecret() {
    return process.env.CRON_SECRET || "";
  },
  get whatsapp() {
    const token = process.env.WHATSAPP_TOKEN;
    const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
    const to = process.env.WHATSAPP_OWNER_NUMBER;
    if (!token || !phoneNumberId || !to) return null;
    return {
      token,
      phoneNumberId,
      to: to.replace(/\D/g, ""),
      template: process.env.WHATSAPP_TEMPLATE || "new_enquiry",
      language: process.env.WHATSAPP_TEMPLATE_LANGUAGE || "en",
      plainText: process.env.WHATSAPP_PLAIN_TEXT === "on",
      apiBase: process.env.WHATSAPP_API_BASE || "https://graph.facebook.com/v23.0",
    };
  },
};
