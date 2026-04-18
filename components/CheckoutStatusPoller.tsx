"use client";

import { useEffect, useState } from "react";
import { LoaderCircle } from "lucide-react";

interface CheckoutStatusPollerProps {
  sessionId: string;
  token: string;
}

export default function CheckoutStatusPoller({
  sessionId,
  token
}: CheckoutStatusPollerProps): JSX.Element {
  const [status, setStatus] = useState<"pending" | "active" | "error">("pending");
  const [message, setMessage] = useState("Waiting for payment confirmation from Lemon Squeezy...");

  useEffect(() => {
    let cancelled = false;

    const poll = async () => {
      try {
        const response = await fetch(
          `/api/checkout?poll=1&session=${encodeURIComponent(sessionId)}&token=${encodeURIComponent(token)}`,
          {
            method: "GET",
            cache: "no-store"
          }
        );

        const payload = (await response.json()) as {
          granted?: boolean;
          pending?: boolean;
        };

        if (cancelled) {
          return;
        }

        if (response.ok && payload.granted) {
          setStatus("active");
          setMessage("Payment confirmed. Unlocking dashboard...");
          window.location.href = "/dashboard?checkout=active";
          return;
        }

        if (response.ok && payload.pending) {
          setStatus("pending");
          setMessage("Still processing payment. This usually takes a few seconds.");
          return;
        }

        setStatus("error");
        setMessage("Could not verify payment yet. Refresh this page in a moment.");
      } catch {
        if (!cancelled) {
          setStatus("error");
          setMessage("Network error while checking payment status.");
        }
      }
    };

    poll();
    const interval = setInterval(poll, 3000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [sessionId, token]);

  return (
    <div className="rounded-xl border border-[#30363d] bg-[#161b22] p-4 text-sm text-[#8b949e]">
      <p className="inline-flex items-center gap-2">
        {status === "pending" ? <LoaderCircle className="h-4 w-4 animate-spin text-[#79c0ff]" /> : null}
        {message}
      </p>
    </div>
  );
}
