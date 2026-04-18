import { createHmac, timingSafeEqual } from "node:crypto";

type LemonWebhookPayload = {
  meta?: {
    event_name?: string;
    custom_data?: {
      session_id?: string;
    };
  };
  data?: {
    attributes?: {
      custom_data?: {
        session_id?: string;
      };
    };
  };
};

interface CheckoutUrlArgs {
  storeId: string;
  productId: string;
  sessionId: string;
  successUrl: string;
  cancelUrl: string;
  email?: string;
}

function toBase64Url(value: Buffer | string): string {
  return Buffer.from(value)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function toSafeBuffer(value: string): Buffer {
  return Buffer.from(value, "utf-8");
}

export function createSessionToken(sessionId: string, secret: string): string {
  const signature = createHmac("sha256", secret).update(sessionId).digest();
  return toBase64Url(signature);
}

export function verifySessionToken(sessionId: string, token: string, secret: string): boolean {
  if (!token) {
    return false;
  }

  const expected = createSessionToken(sessionId, secret);
  const expectedBuffer = toSafeBuffer(expected);
  const tokenBuffer = toSafeBuffer(token);

  if (expectedBuffer.length !== tokenBuffer.length) {
    return false;
  }

  return timingSafeEqual(expectedBuffer, tokenBuffer);
}

export function buildLemonCheckoutUrl({
  storeId,
  productId,
  sessionId,
  successUrl,
  cancelUrl,
  email
}: CheckoutUrlArgs): string {
  const url = new URL(`https://checkout.lemonsqueezy.com/buy/${productId}`);

  url.searchParams.set("checkout[custom][store_id]", storeId);
  url.searchParams.set("checkout[custom][session_id]", sessionId);
  url.searchParams.set("checkout[success_url]", successUrl);
  url.searchParams.set("checkout[cancel_url]", cancelUrl);
  url.searchParams.set("checkout[embed]", "1");
  url.searchParams.set("checkout[media]", "0");
  url.searchParams.set("checkout[logo]", "0");

  if (email) {
    url.searchParams.set("checkout[email]", email);
  }

  return url.toString();
}

export function verifyLemonWebhookSignature(
  rawBody: string,
  signatureHeader: string | null,
  secret: string
): boolean {
  if (!signatureHeader) {
    return false;
  }

  const digest = createHmac("sha256", secret).update(rawBody).digest("hex");
  const expectedBuffer = toSafeBuffer(digest);
  const actualBuffer = toSafeBuffer(signatureHeader);

  if (expectedBuffer.length !== actualBuffer.length) {
    return false;
  }

  return timingSafeEqual(expectedBuffer, actualBuffer);
}

export function extractSessionIdFromWebhook(payload: LemonWebhookPayload): string | null {
  return (
    payload.meta?.custom_data?.session_id ??
    payload.data?.attributes?.custom_data?.session_id ??
    null
  );
}

export function extractWebhookEventName(payload: LemonWebhookPayload): string {
  return payload.meta?.event_name ?? "unknown";
}
