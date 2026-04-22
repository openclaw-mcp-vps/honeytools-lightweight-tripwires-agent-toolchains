import { NextResponse } from "next/server";
import { z } from "zod";
import {
  createTripwire,
  deleteTripwire,
  listTripwires,
  updateTripwire
} from "@/lib/data-store";
import { hasDashboardAccess } from "@/lib/access-guard";

const tripwireSchema = z.object({
  name: z.string().min(2).max(120),
  description: z.string().min(8).max(500),
  scope: z.enum(["file", "api", "command", "custom"]),
  pattern: z.string().min(2).max(200),
  severity: z.enum(["low", "medium", "high", "critical"]),
  action: z.enum(["alert", "block"]),
  enabled: z.boolean().default(true)
});

const tripwirePatchSchema = tripwireSchema.partial().extend({
  id: z.string().uuid()
});

async function unauthorized() {
  const allowed = await hasDashboardAccess();
  if (!allowed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return null;
}

export async function GET() {
  const blocked = await unauthorized();
  if (blocked) return blocked;

  const tripwires = await listTripwires();
  return NextResponse.json({ tripwires });
}

export async function POST(request: Request) {
  const blocked = await unauthorized();
  if (blocked) return blocked;

  const body = await request.json().catch(() => null);
  const parsed = tripwireSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid payload", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const tripwire = await createTripwire(parsed.data);
  return NextResponse.json({ tripwire }, { status: 201 });
}

export async function PUT(request: Request) {
  const blocked = await unauthorized();
  if (blocked) return blocked;

  const body = await request.json().catch(() => null);
  const parsed = tripwirePatchSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid payload", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { id, ...patch } = parsed.data;
  const tripwire = await updateTripwire(id, patch);

  if (!tripwire) {
    return NextResponse.json({ error: "Tripwire not found" }, { status: 404 });
  }

  return NextResponse.json({ tripwire });
}

export async function DELETE(request: Request) {
  const blocked = await unauthorized();
  if (blocked) return blocked;

  const url = new URL(request.url);
  const id = url.searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "Tripwire id is required" }, { status: 400 });
  }

  const deleted = await deleteTripwire(id);

  if (!deleted) {
    return NextResponse.json({ error: "Tripwire not found" }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
