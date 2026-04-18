import { randomUUID } from "node:crypto";
import nodemailer from "nodemailer";
import { appendAlerts, appendTripwireEvent, listRecentEventsForWorkspace } from "@/lib/database";
import type {
  AlertSeverity,
  TripwireAlert,
  TripwireEvent,
  TripwireWebhookPayload
} from "@/types/tripwire";

const dangerousCommandPatterns = [
  /rm\s+-rf\s+\//i,
  /curl\s+[^\n]+\|\s*(sh|bash)/i,
  /chmod\s+777/i,
  /sudo\s+/i,
  /mkfs\./i,
  /dd\s+if=/i,
  /shutdown\s+-/i
];

const sensitiveFilePatterns = [
  /\.env(\.|$)/i,
  /id_rsa/i,
  /\.ssh\//i,
  /credentials?/i,
  /secrets?/i,
  /\/etc\/passwd/i,
  /token/i
];

const sensitiveApiPatterns = [
  /169\.254\.169\.254/i,
  /metadata/i,
  /\/admin(\/|$)/i,
  /\/internal(\/|$)/i,
  /\/v1\/keys/i,
  /\/v1\/secrets/i
];

function createAlert(
  event: TripwireEvent,
  severity: AlertSeverity,
  ruleId: string,
  title: string,
  description: string
): TripwireAlert {
  return {
    id: randomUUID(),
    workspaceId: event.workspaceId,
    eventId: event.id,
    severity,
    status: "open",
    ruleId,
    title,
    description,
    createdAt: new Date().toISOString()
  };
}

function severityScore(severity: AlertSeverity): number {
  if (severity === "critical") return 45;
  if (severity === "high") return 30;
  if (severity === "medium") return 18;
  return 8;
}

function evaluateEvent(event: TripwireEvent, recentEvents: TripwireEvent[]): TripwireAlert[] {
  const alerts: TripwireAlert[] = [];

  if (event.eventType === "command_exec") {
    if (dangerousCommandPatterns.some((rule) => rule.test(event.target))) {
      alerts.push(
        createAlert(
          event,
          "critical",
          "dangerous-command",
          "Dangerous command detected",
          `Agent ${event.agentId} attempted a high-risk command: ${event.target}`
        )
      );
    }

    if (event.status === "blocked") {
      alerts.push(
        createAlert(
          event,
          "medium",
          "blocked-command",
          "Blocked command execution",
          `A command was blocked by your runtime guardrails: ${event.target}`
        )
      );
    }
  }

  if (event.eventType === "file_access") {
    if (sensitiveFilePatterns.some((rule) => rule.test(event.target))) {
      alerts.push(
        createAlert(
          event,
          "high",
          "sensitive-file-access",
          "Sensitive file access",
          `Agent ${event.agentId} accessed a sensitive path: ${event.target}`
        )
      );
    }

    if (event.status === "failure") {
      alerts.push(
        createAlert(
          event,
          "low",
          "failed-file-access",
          "Failed file access attempt",
          `File access failed and may indicate probing behavior: ${event.target}`
        )
      );
    }
  }

  if (event.eventType === "api_call") {
    if (sensitiveApiPatterns.some((rule) => rule.test(event.target))) {
      alerts.push(
        createAlert(
          event,
          "high",
          "sensitive-api-call",
          "Sensitive API access",
          `Agent ${event.agentId} called a high-risk endpoint: ${event.target}`
        )
      );
    }

    if (event.status === "failure") {
      alerts.push(
        createAlert(
          event,
          "medium",
          "failed-api-call",
          "Repeated API failures",
          `The agent reported a failed API call to ${event.target}`
        )
      );
    }
  }

  const tenMinutesAgo = Date.now() - 10 * 60 * 1000;
  const burstCount = recentEvents.filter((recent) => {
    return (
      recent.agentId === event.agentId &&
      recent.eventType === event.eventType &&
      new Date(recent.timestamp).getTime() >= tenMinutesAgo
    );
  }).length;

  if (burstCount >= 10) {
    alerts.push(
      createAlert(
        event,
        "medium",
        "behavior-burst",
        "Unusual operation burst",
        `Agent ${event.agentId} triggered ${burstCount} ${event.eventType} operations in 10 minutes.`
      )
    );
  }

  const recentFailures = recentEvents.filter((recent) => {
    return recent.agentId === event.agentId && recent.status === "failure";
  }).length;

  if (recentFailures >= 6) {
    alerts.push(
      createAlert(
        event,
        "high",
        "failure-streak",
        "Agent failure streak",
        `Agent ${event.agentId} has ${recentFailures} failed operations in the last hour.`
      )
    );
  }

  return alerts;
}

async function sendAlertEmail(event: TripwireEvent, alerts: TripwireAlert[]): Promise<void> {
  if (!alerts.some((alert) => alert.severity === "critical" || alert.severity === "high")) {
    return;
  }

  const host = process.env.SMTP_HOST;
  const port = process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : 587;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const to = process.env.ALERT_EMAIL_TO;
  const from = process.env.ALERT_EMAIL_FROM ?? "alerts@honeytools.dev";

  if (!host || !user || !pass || !to || !Number.isFinite(port)) {
    return;
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: {
      user,
      pass
    }
  });

  const alertLines = alerts
    .map((alert) => `${alert.severity.toUpperCase()} - ${alert.title}: ${alert.description}`)
    .join("\n");

  await transporter.sendMail({
    from,
    to,
    subject: `[Honeytools] ${alerts[0]?.severity.toUpperCase()} alert for ${event.workspaceId}`,
    text: `Workspace: ${event.workspaceId}\nAgent: ${event.agentId}\nEvent: ${event.eventType}\nTarget: ${event.target}\n\n${alertLines}`
  });
}

export async function ingestTripwireEvent(payload: TripwireWebhookPayload, sourceIp?: string): Promise<{
  event: TripwireEvent;
  alerts: TripwireAlert[];
  riskScore: number;
}> {
  const event: TripwireEvent = {
    id: randomUUID(),
    workspaceId: payload.workspaceId,
    agentId: payload.agentId,
    eventType: payload.eventType,
    status: payload.status ?? "success",
    target: payload.target,
    timestamp: payload.timestamp ?? new Date().toISOString(),
    metadata: payload.metadata,
    sourceIp
  };

  const recentEvents = await listRecentEventsForWorkspace(event.workspaceId, 300, 60);
  const alerts = evaluateEvent(event, recentEvents);
  const riskScore = Math.min(
    100,
    alerts.reduce((score, alert) => score + severityScore(alert.severity), 0)
  );

  await appendTripwireEvent(event);
  await appendAlerts(alerts);
  await sendAlertEmail(event, alerts);

  return {
    event,
    alerts,
    riskScore
  };
}
