import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import type { NextRequest, NextResponse } from "next/server";
import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { z } from "zod";

const ACCESS_COOKIE_NAME = "honeytools_paid";
const ACCESS_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 31;

interface AccessClaims {
  sessionId: string;
  email?: string;
  plan: "starter";
  issuedAt: string;
}

function getAccessCookieSecret(): string {
  return (
    process.env.LEMON_SQUEEZY_WEBHOOK_SECRET ??
    process.env.NEXTAUTH_SECRET ??
    "honeytools-local-secret-change-me"
  );
}

function encodeBase64Url(value: string): string {
  return Buffer.from(value, "utf-8")
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function decodeBase64Url(value: string): string {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const pad = normalized.length % 4 === 0 ? "" : "=".repeat(4 - (normalized.length % 4));
  return Buffer.from(normalized + pad, "base64").toString("utf-8");
}

function signPayload(payload: string): string {
  return createHmac("sha256", getAccessCookieSecret())
    .update(payload)
    .digest("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

export function createAccessCookieValue(sessionId: string, email?: string): string {
  const claims: AccessClaims = {
    sessionId,
    email,
    plan: "starter",
    issuedAt: new Date().toISOString()
  };

  const payload = encodeBase64Url(JSON.stringify(claims));
  const signature = signPayload(payload);
  return `${payload}.${signature}`;
}

export function verifyAccessCookieValue(token: string | undefined): AccessClaims | null {
  if (!token) {
    return null;
  }

  const [payload, signature] = token.split(".");
  if (!payload || !signature) {
    return null;
  }

  const expectedSignature = signPayload(payload);
  const expectedBuffer = Buffer.from(expectedSignature, "utf-8");
  const actualBuffer = Buffer.from(signature, "utf-8");

  if (expectedBuffer.length !== actualBuffer.length) {
    return null;
  }

  if (!timingSafeEqual(expectedBuffer, actualBuffer)) {
    return null;
  }

  try {
    const claims = JSON.parse(decodeBase64Url(payload)) as AccessClaims;
    if (!claims.sessionId || !claims.issuedAt) {
      return null;
    }
    return claims;
  } catch {
    return null;
  }
}

export function setPaidAccessCookie(response: NextResponse, sessionId: string, email?: string): void {
  response.cookies.set({
    name: ACCESS_COOKIE_NAME,
    value: createAccessCookieValue(sessionId, email),
    maxAge: ACCESS_COOKIE_MAX_AGE_SECONDS,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    httpOnly: true,
    path: "/"
  });
}

export async function hasPaidAccessFromCookies(): Promise<boolean> {
  const store = await cookies();
  const token = store.get(ACCESS_COOKIE_NAME)?.value;
  return verifyAccessCookieValue(token) !== null;
}

export function hasPaidAccessFromRequest(request: NextRequest): boolean {
  const token = request.cookies.get(ACCESS_COOKIE_NAME)?.value;
  return verifyAccessCookieValue(token) !== null;
}

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Honeytools Admin",
      credentials: {
        email: {
          label: "Email",
          type: "email"
        },
        password: {
          label: "Password",
          type: "password"
        }
      },
      async authorize(rawCredentials) {
        const parsed = credentialsSchema.safeParse(rawCredentials);
        if (!parsed.success) {
          return null;
        }

        const expectedEmail = process.env.ADMIN_EMAIL;
        const expectedPassword = process.env.ADMIN_PASSWORD;

        if (!expectedEmail || !expectedPassword) {
          return null;
        }

        if (
          parsed.data.email.toLowerCase() === expectedEmail.toLowerCase() &&
          parsed.data.password === expectedPassword
        ) {
          return {
            id: "honeytools-admin",
            email: expectedEmail,
            name: "Honeytools Admin"
          };
        }

        return null;
      }
    })
  ],
  pages: {
    signIn: "/"
  },
  session: {
    strategy: "jwt"
  },
  secret: process.env.NEXTAUTH_SECRET ?? process.env.LEMON_SQUEEZY_WEBHOOK_SECRET
};
