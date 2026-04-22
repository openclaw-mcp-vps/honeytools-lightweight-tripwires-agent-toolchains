"use client";

import { FormEvent, Suspense, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowRight, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

function UnlockContent() {
  const params = useSearchParams();
  const router = useRouter();
  const [sessionId, setSessionId] = useState(params.get("session_id") ?? "");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const hasPrefilledSession = useMemo(() => sessionId.length > 0, [sessionId]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const response = await fetch("/api/access/confirm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId })
    });

    if (!response.ok) {
      const payload = (await response.json()) as { error?: string };
      setError(payload.error ?? "Unable to unlock dashboard access.");
      setIsSubmitting(false);
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-xl items-center px-6 py-12">
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <KeyRound size={18} className="text-[#f4b250]" />
            Unlock Honeytools Access
          </CardTitle>
          <CardDescription>
            After paying through Stripe Payment Link, paste your Checkout Session ID (starts with
            `cs_test_` or `cs_live_`) to enable dashboard access on this browser.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={onSubmit}>
            <div className="space-y-2">
              <label htmlFor="session" className="text-sm text-[#cdd9ea]">
                Stripe Checkout Session ID
              </label>
              <Input
                id="session"
                value={sessionId}
                onChange={(e) => setSessionId(e.target.value)}
                placeholder="cs_test_a1b2c3..."
              />
            </div>

            {hasPrefilledSession ? (
              <p className="rounded-md border border-[#2d4c73] bg-[#13253d] px-3 py-2 text-xs text-[#95b6de]">
                Session ID detected from URL query parameter.
              </p>
            ) : null}

            {error ? <p className="text-sm text-[#ff8fab]">{error}</p> : null}

            <Button type="submit" disabled={isSubmitting || !sessionId} className="w-full">
              {isSubmitting ? "Verifying purchase..." : "Unlock dashboard"}
            </Button>
          </form>

          <div className="mt-5 space-y-3 rounded-lg border border-[#2a3a50] bg-[#0f1825] p-4 text-xs text-[#93aac7]">
            <p>
              In Stripe Payment Link settings, set your post-payment redirect URL to:
              <br />
              <code className="text-[#e1ecfa]">
                https://your-domain.com/unlock?session_id={"{CHECKOUT_SESSION_ID}"}
              </code>
            </p>
            <p>
              This keeps checkout hosted by Stripe while enabling a cookie-gated app experience for
              paid users.
            </p>
          </div>

          <Link
            href="/"
            className="mt-5 inline-flex items-center gap-2 text-sm text-[#9eb4cf] hover:text-[#dbe9fb]"
          >
            Back to pricing <ArrowRight size={14} />
          </Link>
        </CardContent>
      </Card>
    </main>
  );
}

export default function UnlockPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto flex min-h-screen max-w-xl items-center px-6 py-12 text-sm text-[#9fb0c5]">
          Loading checkout confirmation...
        </main>
      }
    >
      <UnlockContent />
    </Suspense>
  );
}
