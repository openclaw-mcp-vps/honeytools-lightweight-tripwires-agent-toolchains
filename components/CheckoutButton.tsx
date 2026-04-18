"use client";

import { useState } from "react";
import { ArrowRight, LoaderCircle } from "lucide-react";

declare global {
  interface Window {
    createLemonSqueezy?: () => void;
    LemonSqueezy?: {
      Url?: {
        Open?: (url: string) => void;
      };
    };
  }
}

interface CheckoutButtonProps {
  className?: string;
  label?: string;
  email?: string;
}

export default function CheckoutButton({
  className,
  label = "Start monitoring for $15/mo",
  email
}: CheckoutButtonProps): JSX.Element {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const beginCheckout = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "content-type": "application/json"
        },
        body: JSON.stringify({
          email,
          source: window.location.pathname
        })
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(payload?.error ?? "Failed to create checkout session.");
      }

      const payload = (await response.json()) as { checkoutUrl: string };

      if (!payload.checkoutUrl) {
        throw new Error("Checkout URL was not returned.");
      }

      if (typeof window.createLemonSqueezy === "function") {
        window.createLemonSqueezy();
      }

      if (window.LemonSqueezy?.Url?.Open) {
        window.LemonSqueezy.Url.Open(payload.checkoutUrl);
      } else {
        window.location.href = payload.checkoutUrl;
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Checkout failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-2">
      <button
        type="button"
        disabled={loading}
        onClick={beginCheckout}
        className={`inline-flex items-center gap-2 rounded-lg bg-[#238636] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#2ea043] disabled:cursor-not-allowed disabled:opacity-70 ${
          className ?? ""
        }`}
      >
        {loading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
        {loading ? "Opening checkout..." : label}
      </button>
      {error ? <p className="text-xs text-[#ff7b72]">{error}</p> : null}
    </div>
  );
}
