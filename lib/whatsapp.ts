import "server-only";
import { env } from "./env";
import { serviceDb } from "./supabase";
import { plainMessage, templateValues, type Alert } from "./whatsapp-message";

type Settings = NonNullable<typeof env.whatsapp>;

class WhatsAppError extends Error {
  constructor(message: string, readonly code: number) { super(message); }
}

async function call(settings: Settings, content: Record<string, unknown>) {
  const res = await fetch(`${settings.apiBase}/${settings.phoneNumberId}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${settings.token}`, "Content-Type": "application/json" },
    signal: AbortSignal.timeout(8000),
    body: JSON.stringify({ messaging_product: "whatsapp", to: settings.to, ...content }),
  });
  if (res.ok) return;
  const body = await res.json().catch(() => null);
  throw new WhatsAppError(`WhatsApp ${res.status}: ${String(body?.error?.message ?? "no details").slice(0, 200)}`, Number(body?.error?.code));
}

const TEMPLATE_NOT_READY = [132001, 132015, 132016];
const PLAIN_NOTE = "Sent as a plain message. It only arrives if you wrote to the alert number in the last 24 hours.";

/**
 * WhatsApp Cloud API. Business-started messages must use an approved template. Until ours is
 * approved, WHATSAPP_PLAIN_TEXT=on sends ordinary messages, which WhatsApp delivers only within
 * 24 hours of the owner's last message to the number. Returns a note for the inbox.
 */
async function send(settings: Settings, alert: Alert) {
  try {
    await call(settings, {
      type: "template",
      template: {
        name: settings.template,
        language: { code: settings.language },
        components: [{ type: "body", parameters: templateValues(alert).map((text) => ({ type: "text", text })) }],
      },
    });
    return "";
  } catch (e) {
    if (!settings.plainText || !(e instanceof WhatsAppError) || !TEMPLATE_NOT_READY.includes(e.code)) throw e;
    await call(settings, { type: "text", text: { body: plainMessage(alert) } });
    return PLAIN_NOTE;
  }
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
        const note = await send(settings, alert);
        ok = true;
        update = { alert_status: "sent", alert_sent_at: new Date().toISOString(), alert_error: note };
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
