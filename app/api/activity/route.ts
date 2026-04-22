import { NextResponse } from "next/server";
import { listActivity } from "@/lib/data-store";
import { hasDashboardAccess } from "@/lib/access-guard";

export async function GET(request: Request) {
  const allowed = await hasDashboardAccess();
  if (!allowed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(request.url);
  const limit = Number(url.searchParams.get("limit") ?? "150");
  const activity = await listActivity(limit);

  return NextResponse.json({ activity });
}
