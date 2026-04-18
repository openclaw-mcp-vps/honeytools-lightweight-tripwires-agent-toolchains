import { NextRequest, NextResponse } from "next/server";
import { hasPaidAccessFromRequest } from "@/lib/auth";
import { getDashboardSummary } from "@/lib/database";

export async function GET(request: NextRequest): Promise<NextResponse> {
  if (!hasPaidAccessFromRequest(request)) {
    return NextResponse.json({ error: "Paid access required" }, { status: 403 });
  }

  const lookbackHoursParam = request.nextUrl.searchParams.get("lookbackHours");
  const lookbackHours = lookbackHoursParam ? Number.parseInt(lookbackHoursParam, 10) : 72;

  const summary = await getDashboardSummary(Number.isNaN(lookbackHours) ? 72 : lookbackHours);

  return NextResponse.json(summary, {
    headers: {
      "cache-control": "no-store"
    }
  });
}
