import { NextResponse } from "next/server";
import { z } from "zod";
import { dispatchAlertForMatch } from "@/lib/alert-dispatcher";
import { appendActivity, listTripwires } from "@/lib/data-store";
import { evaluateTripwires } from "@/lib/tripwire-engine";

const eventSchema = z.object({
  agentId: z.string().min(1),
  workflowId: z.string().optional(),
  type: z.enum(["file_access", "api_call", "command_exec"]),
  filePath: z.string().optional(),
  apiHost: z.string().optional(),
  command: z.string().optional(),
  riskScore: z.number().min(0).max(100).optional(),
  metadata: z.record(z.unknown()).optional()
});

export async function POST(request: Request) {
  const expectedApiKey = process.env.AGENT_WEBHOOK_TOKEN;
  const receivedApiKey = request.headers.get("x-honeytools-key");

  if (expectedApiKey && expectedApiKey !== receivedApiKey) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = eventSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid event payload",
        details: parsed.error.flatten()
      },
      { status: 400 }
    );
  }

  const event = await appendActivity(parsed.data);
  const tripwires = await listTripwires();
  const matches = evaluateTripwires(event, tripwires);

  await Promise.all(matches.map((match) => dispatchAlertForMatch(match, event)));

  return NextResponse.json({
    accepted: true,
    eventId: event.id,
    alertsTriggered: matches.length,
    blocked: matches.some((match) => match.tripwire.action === "block")
  });
}
