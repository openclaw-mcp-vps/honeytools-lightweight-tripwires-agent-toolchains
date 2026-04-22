import { NextResponse } from "next/server";
import { z } from "zod";
import { acknowledgeAlert, listAlerts } from "@/lib/data-store";
import { hasDashboardAccess } from "@/lib/access-guard";

const acknowledgeSchema = z.object({
  alertId: z.string().uuid()
});

async function unauthorized() {
  const allowed = await hasDashboardAccess();
  if (!allowed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return null;
}

export async function GET(request: Request) {
  const blocked = await unauthorized();
  if (blocked) return blocked;

  const url = new URL(request.url);
  const status = url.searchParams.get("status");
  const limit = Number(url.searchParams.get("limit") ?? "100");
  const alerts = await listAlerts(limit);

  const filtered =
    status === "open" || status === "acknowledged"
      ? alerts.filter((alert) => alert.status === status)
      : alerts;

  return NextResponse.json({ alerts: filtered });
}

export async function PATCH(request: Request) {
  const blocked = await unauthorized();
  if (blocked) return blocked;

  const body = await request.json().catch(() => null);
  const parsed = acknowledgeSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid payload",
        details: parsed.error.flatten()
      },
      { status: 400 }
    );
  }

  const alert = await acknowledgeAlert(parsed.data.alertId);

  if (!alert) {
    return NextResponse.json({ error: "Alert not found" }, { status: 404 });
  }

  return NextResponse.json({ alert });
}
