import type { Metadata } from "next";
import Link from "next/link";
import { LockKeyhole, ShieldCheck, Webhook } from "lucide-react";
import CheckoutButton from "@/components/CheckoutButton";
import CheckoutStatusPoller from "@/components/CheckoutStatusPoller";
import IntegrationGuide from "@/components/IntegrationGuide";
import TripwiresDashboard from "@/components/TripwiresDashboard";
import { hasPaidAccessFromCookies } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Dashboard | Honeytools",
  description:
    "Monitor file access, API calls, and command execution alerts from your AI agent toolchains."
};

interface DashboardPageProps {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}

function firstParam(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) {
    return value[0];
  }

  return value;
}

export default async function DashboardPage({
  searchParams
}: DashboardPageProps): Promise<JSX.Element> {
  const params = (await searchParams) ?? {};
  const checkoutState = firstParam(params.checkout);
  const sessionId = firstParam(params.session);
  const token = firstParam(params.token);
  const hasPaidAccess = await hasPaidAccessFromCookies();

  if (!hasPaidAccess) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-8 px-6 py-8 md:px-8">
        <header className="flex items-center justify-between">
          <Link href="/" className="text-lg font-semibold text-[#f0f6fc]">
            Honeytools
          </Link>
          <Link
            href="/"
            className="rounded-md border border-[#30363d] px-3 py-2 text-sm text-[#c9d1d9] transition hover:border-[#58a6ff] hover:text-[#f0f6fc]"
          >
            Back to site
          </Link>
        </header>

        <section className="rounded-2xl border border-[#30363d] bg-[#161b22] p-6 md:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-2xl space-y-3">
              <p className="inline-flex items-center gap-2 rounded-full border border-[#30363d] bg-[#0d1117] px-3 py-1 text-xs uppercase tracking-[0.14em] text-[#79c0ff]">
                <LockKeyhole className="h-3.5 w-3.5" />
                Paid access required
              </p>
              <h1 className="text-3xl font-semibold text-[#f0f6fc]">Unlock the protected tripwire console</h1>
              <p className="text-sm leading-relaxed text-[#8b949e]">
                The dashboard and alert engine are available after checkout. Once payment confirms, Honeytools sets a signed
                access cookie and unlocks this route.
              </p>
            </div>
            <CheckoutButton label="Unlock for $15/mo" />
          </div>

          {checkoutState === "pending" && sessionId && token ? (
            <div className="mt-5">
              <CheckoutStatusPoller sessionId={sessionId} token={token} />
            </div>
          ) : null}

          <div className="mt-6 grid gap-3 md:grid-cols-2">
            <article className="rounded-xl border border-[#30363d] bg-[#11161d] p-4">
              <p className="inline-flex items-center gap-2 text-sm font-semibold text-[#f0f6fc]">
                <ShieldCheck className="h-4 w-4 text-[#3fb950]" />
                What you get
              </p>
              <p className="mt-2 text-sm text-[#8b949e]">
                Real-time detection of sensitive file access, risky API calls, and dangerous command execution.
              </p>
            </article>
            <article className="rounded-xl border border-[#30363d] bg-[#11161d] p-4">
              <p className="inline-flex items-center gap-2 text-sm font-semibold text-[#f0f6fc]">
                <Webhook className="h-4 w-4 text-[#79c0ff]" />
                Event endpoint
              </p>
              <p className="mt-2 text-sm text-[#8b949e]">
                Send telemetry to <code className="text-[#79c0ff]">/api/webhooks/tripwire</code> after purchase.
              </p>
            </article>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-8 md:px-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-lg font-semibold text-[#f0f6fc]">Honeytools dashboard</p>
          <p className="text-sm text-[#8b949e]">
            Lightweight tripwires for file access, API calls, and command execution in your agent stack.
          </p>
        </div>
        <Link
          href="/"
          className="rounded-md border border-[#30363d] px-3 py-2 text-sm text-[#c9d1d9] transition hover:border-[#58a6ff] hover:text-[#f0f6fc]"
        >
          Home
        </Link>
      </header>

      <TripwiresDashboard />
      <IntegrationGuide />
    </main>
  );
}
