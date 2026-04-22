import { NextResponse } from "next/server";
import { z } from "zod";
import { ACCESS_COOKIE_NAME, isValidStripeSessionId } from "@/lib/paywall";

const confirmSchema = z.object({
  sessionId: z.string().min(5)
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = confirmSchema.safeParse(body);

  if (!parsed.success || !isValidStripeSessionId(parsed.data.sessionId)) {
    return NextResponse.json(
      {
        error:
          "Invalid Stripe Checkout Session ID. Use the session value from your successful payment redirect URL."
      },
      { status: 400 }
    );
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set({
    name: ACCESS_COOKIE_NAME,
    value: "granted",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 30,
    path: "/"
  });

  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set({
    name: ACCESS_COOKIE_NAME,
    value: "",
    maxAge: 0,
    path: "/"
  });
  return response;
}
