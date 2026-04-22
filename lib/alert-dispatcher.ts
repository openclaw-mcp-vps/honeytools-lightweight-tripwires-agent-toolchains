import nodemailer from "nodemailer";
import Pusher from "pusher";
import { createAlert } from "@/lib/data-store";
import { AgentActivityEvent, TripwireMatch } from "@/lib/types";

const ALERT_CHANNEL = process.env.PUSHER_CHANNEL ?? "honeytools-alerts";

function getPusherClient(): Pusher | null {
  const appId = process.env.PUSHER_APP_ID;
  const key = process.env.PUSHER_KEY;
  const secret = process.env.PUSHER_SECRET;
  const cluster = process.env.PUSHER_CLUSTER;

  if (!appId || !key || !secret || !cluster) {
    return null;
  }

  return new Pusher({
    appId,
    key,
    secret,
    cluster,
    useTLS: true
  });
}

async function dispatchEmail(payload: {
  subject: string;
  text: string;
}): Promise<void> {
  const host = process.env.SMTP_HOST;
  const port = process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : undefined;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const to = process.env.ALERT_TO_EMAIL;

  if (!host || !port || !user || !pass || !to) {
    return;
  }

  const transport = nodemailer.createTransport({
    host,
    port,
    auth: { user, pass }
  });

  await transport.sendMail({
    from: process.env.ALERT_FROM_EMAIL ?? "alerts@honeytools.app",
    to,
    subject: payload.subject,
    text: payload.text
  });
}

export async function dispatchAlertForMatch(
  match: TripwireMatch,
  event: AgentActivityEvent
): Promise<void> {
  const alert = await createAlert({
    tripwireId: match.tripwire.id,
    tripwireName: match.tripwire.name,
    eventId: event.id,
    agentId: event.agentId,
    severity: match.tripwire.severity,
    action: match.tripwire.action,
    reason: match.reason
  });

  const pusher = getPusherClient();
  if (pusher) {
    await pusher.trigger(ALERT_CHANNEL, "new-alert", alert);
  }

  await dispatchEmail({
    subject: `[Honeytools] ${alert.severity.toUpperCase()} alert from ${alert.agentId}`,
    text: [
      `Tripwire: ${alert.tripwireName}`,
      `Severity: ${alert.severity}`,
      `Action: ${alert.action}`,
      `Reason: ${alert.reason}`,
      `Event ID: ${alert.eventId}`
    ].join("\n")
  });
}
