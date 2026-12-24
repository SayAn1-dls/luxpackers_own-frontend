import "server-only";
import { env } from "./env";
import { serviceDb } from "./supabase";
import { templateValues, type Alert } from "./whatsapp-message";

type Settings = NonNullable<typeof env.whatsapp>;

/** WhatsApp Cloud API. Business-started messages must use an approved template. */
async function send(settings: Settings, alert: Alert) {
  const res = await fetch(`${settings.apiBase}/${settings.phoneNumberId}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${settings.token}`, "Content-Type": "application/json" },
    signal: AbortSignal.timeout(8000),
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to: settings.to,
      type: "template",
      template: {
        name: settings.template,
        language: { code: settings.language },
        components: [{ type: "body", parameters: templateValues(alert).map((text) => ({ type: "text", text })) }],
      },
    }),
  });
  if (res.ok) return;
  const body = await res.json().catch(() => null);
  throw new Error(`WhatsApp ${res.status}: ${String(body?.error?.message ?? "no details").slice(0, 200)}`);
}

const MAX_ATTEMPTS = 8;

/** Sends every alert that is due. Failures stay queued and are tried again later. */
export async function deliverAlerts(limit = 10) {
  const settings = env.whatsapp;
  if (!settings) return { sent: 0, failed: 0, connected: false };
  const db = serviceDb();
  const { data, error } = await db.rpc("claim_alerts", { p_limit: limit });
  if (error) throw new Error(`Could not read the alert queue: ${error.message}`);
  const results = await Promise.all(
    ((data ?? []) as Alert[]).map(async (alert) => {
      let update: Record<string, unknown>;
      let ok = false;
      try {
        await send(settings, alert);
        ok = true;
        update = { alert_status: "sent", alert_sent_at: new Date().toISOString(), alert_error: "" };
      } catch (e) {
        update = {
          alert_error: e instanceof Error ? e.message : "Unknown error",
          ...(alert.attempts >= MAX_ATTEMPTS ? { alert_status: "failed" } : {}),
        };
      }
      const { error: saveError } = await db.from("enquiry_desk").update(update).eq("enquiry_id", alert.enquiry_id);
      if (saveError) console.error("alert status not saved", alert.reference, saveError.message);
      return ok;
    }),
  );
  const sent = results.filter(Boolean).length;
  return { sent, failed: results.length - sent, connected: true };
}
