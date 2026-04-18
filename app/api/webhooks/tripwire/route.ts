import { z } from "zod";
import { NextResponse } from "next/server";
import { ingestTripwireEvent } from "@/lib/alert-engine";
import type { TripwireWebhookPayload } from "@/types/tripwire";

const tripwireSchema: z.ZodType<TripwireWebhookPayload> = z.object({
  workspaceId: z.string().min(2),
  agentId: z.string().min(2),
  eventType: z.enum(["file_access", "api_call", "command_exec"]),
  status: z.enum(["success", "failure", "blocked"]).optional(),
  target: z.string().min(2),
  timestamp: z.string().datetime().optional(),
  metadata: z
    .record(z.union([z.string(), z.number(), z.boolean(), z.null()]))
    .optional()
});

export async function POST(request: Request): Promise<NextResponse> {
  const expectedSecret = process.env.TRIPWIRE_WEBHOOK_SECRET ?? process.env.LEMON_SQUEEZY_WEBHOOK_SECRET;
  if (expectedSecret) {
    const providedSecret = request.headers.get("x-tripwire-secret");
    if (!providedSecret || providedSecret !== expectedSecret) {
      return NextResponse.json({ error: "Unauthorized webhook request" }, { status: 401 });
    }
  }

  const rawPayload = await request.json();
  const parsed = tripwireSchema.safeParse(rawPayload);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid tripwire payload",
        details: parsed.error.flatten()
      },
      { status: 400 }
    );
  }

  const sourceIp = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const outcome = await ingestTripwireEvent(parsed.data, sourceIp);

  return NextResponse.json(
    {
      accepted: true,
      eventId: outcome.event.id,
      alertCount: outcome.alerts.length,
      riskScore: outcome.riskScore
    },
    { status: 202 }
  );
}
