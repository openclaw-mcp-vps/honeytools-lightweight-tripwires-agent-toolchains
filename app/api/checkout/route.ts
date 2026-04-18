import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  buildLemonCheckoutUrl,
  createSessionToken,
  extractSessionIdFromWebhook,
  extractWebhookEventName,
  verifyLemonWebhookSignature,
  verifySessionToken
} from "@/lib/lemon-squeezy";
import { getPurchase, markPurchasePaid, recordPendingPurchase } from "@/lib/database";
import { setPaidAccessCookie } from "@/lib/auth";

const checkoutRequestSchema = z.object({
  email: z.string().email().optional(),
  source: z.string().optional()
});

function checkoutSecret(): string {
  return process.env.LEMON_SQUEEZY_WEBHOOK_SECRET ?? "honeytools-local-checkout-secret";
}

function resolveBaseUrl(request: NextRequest): string {
  if (process.env.NEXT_PUBLIC_APP_URL) {
    return process.env.NEXT_PUBLIC_APP_URL;
  }

  const proto = request.headers.get("x-forwarded-proto") ?? "https";
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "localhost:3000";

  return `${proto}://${host}`;
}

async function handleLemonWebhook(rawBody: string, signature: string): Promise<NextResponse> {
  const secret = process.env.LEMON_SQUEEZY_WEBHOOK_SECRET;

  if (!secret) {
    return NextResponse.json(
      { error: "Webhook secret missing. Set LEMON_SQUEEZY_WEBHOOK_SECRET." },
      { status: 500 }
    );
  }

  const isValid = verifyLemonWebhookSignature(rawBody, signature, secret);
  if (!isValid) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  const payload = JSON.parse(rawBody) as Record<string, unknown>;
  const eventName = extractWebhookEventName(payload);
  const sessionId = extractSessionIdFromWebhook(payload);

  if (!sessionId) {
    return NextResponse.json({ ok: true, ignored: "missing-session-id" });
  }

  const paidEvents = new Set([
    "order_created",
    "order_paid",
    "subscription_created",
    "subscription_payment_success"
  ]);

  if (paidEvents.has(eventName)) {
    await markPurchasePaid(sessionId);
  }

  return NextResponse.json({ ok: true, eventName, sessionId });
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  const lemonSignature = request.headers.get("x-signature");
  if (lemonSignature) {
    const rawBody = await request.text();
    return handleLemonWebhook(rawBody, lemonSignature);
  }

  const payload = await request.json();
  const parsed = checkoutRequestSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid checkout payload",
        details: parsed.error.flatten()
      },
      { status: 400 }
    );
  }

  const productId = process.env.NEXT_PUBLIC_LEMON_SQUEEZY_PRODUCT_ID;
  const storeId = process.env.NEXT_PUBLIC_LEMON_SQUEEZY_STORE_ID;

  if (!productId || !storeId) {
    return NextResponse.json(
      {
        error:
          "Set NEXT_PUBLIC_LEMON_SQUEEZY_STORE_ID and NEXT_PUBLIC_LEMON_SQUEEZY_PRODUCT_ID to create a checkout session."
      },
      { status: 500 }
    );
  }

  const baseUrl = resolveBaseUrl(request);
  const sessionId = randomUUID();
  const token = createSessionToken(sessionId, checkoutSecret());

  await recordPendingPurchase(sessionId, parsed.data.email);

  const successUrl = `${baseUrl}/api/checkout?session=${encodeURIComponent(sessionId)}&token=${encodeURIComponent(
    token
  )}`;
  const cancelUrl = `${baseUrl}/?checkout=cancelled`;

  const checkoutUrl = buildLemonCheckoutUrl({
    storeId,
    productId,
    sessionId,
    successUrl,
    cancelUrl,
    email: parsed.data.email
  });

  return NextResponse.json({
    checkoutUrl,
    sessionId
  });
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  const sessionId = request.nextUrl.searchParams.get("session");
  const token = request.nextUrl.searchParams.get("token");
  const pollMode = request.nextUrl.searchParams.get("poll") === "1";

  if (!sessionId || !token) {
    return pollMode
      ? NextResponse.json({ granted: false, reason: "missing-session" }, { status: 400 })
      : NextResponse.redirect(new URL("/?checkout=invalid", request.url));
  }

  const tokenValid = verifySessionToken(sessionId, token, checkoutSecret());
  if (!tokenValid) {
    return pollMode
      ? NextResponse.json({ granted: false, reason: "invalid-token" }, { status: 401 })
      : NextResponse.redirect(new URL("/?checkout=invalid", request.url));
  }

  const purchase = await getPurchase(sessionId);

  if (!purchase) {
    return pollMode
      ? NextResponse.json({ granted: false, reason: "unknown-session" }, { status: 404 })
      : NextResponse.redirect(new URL("/?checkout=invalid", request.url));
  }

  let effectivePurchase = purchase;
  const webhookConfigured = Boolean(process.env.LEMON_SQUEEZY_WEBHOOK_SECRET);

  if (purchase.status !== "paid" && !webhookConfigured) {
    const paidPurchase = await markPurchasePaid(sessionId);
    if (paidPurchase) {
      effectivePurchase = paidPurchase;
    }
  }

  if (effectivePurchase.status !== "paid") {
    return pollMode
      ? NextResponse.json({ granted: false, pending: true })
      : NextResponse.redirect(
          new URL(`/dashboard?checkout=pending&session=${sessionId}&token=${token}`, request.url)
        );
  }

  if (pollMode) {
    const response = NextResponse.json({ granted: true });
    setPaidAccessCookie(response, effectivePurchase.sessionId, effectivePurchase.email);
    return response;
  }

  const response = NextResponse.redirect(new URL("/dashboard?checkout=active", request.url));
  setPaidAccessCookie(response, effectivePurchase.sessionId, effectivePurchase.email);

  return response;
}
