import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Eye, FileSearch, ShieldAlert, TerminalSquare, Webhook } from "lucide-react";
import CheckoutButton from "@/components/CheckoutButton";

export const metadata: Metadata = {
  title: "Honeytools | Agent tripwires that catch risky behavior early",
  description:
    "Lightweight monitoring tripwires for AI agent toolchains. Detect sensitive file access, risky API calls, and dangerous commands before incidents escalate."
};

const faq = [
  {
    question: "How quickly can we integrate Honeytools?",
    answer:
      "Most teams send their first tripwire events in under 15 minutes. You only need to instrument three call sites: file access, API calls, and command execution."
  },
  {
    question: "What kinds of incidents can Honeytools detect?",
    answer:
      "Honeytools flags sensitive file reads like .env access, dangerous command patterns such as curl-pipe-shell, calls to internal admin endpoints, and sudden failure bursts that suggest runaway behavior."
  },
  {
    question: "Do we need a full SIEM to use this?",
    answer:
      "No. Honeytools is intentionally lightweight and built for product teams. You can run it as a standalone tripwire layer before deciding whether to forward alerts to enterprise tooling."
  },
  {
    question: "How does the $15/mo plan work?",
    answer:
      "You get one production workspace with real-time dashboarding, alert rules for file/API/command events, and webhook ingestion for agent workflows."
  }
];

export default function LandingPage(): JSX.Element {
  return (
    <main className="relative overflow-hidden bg-[#0d1117]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(47,129,247,0.14),_transparent_45%),radial-gradient(circle_at_75%_10%,_rgba(35,134,54,0.11),_transparent_35%)]" />

      <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-20 px-6 pb-20 pt-8 md:px-8">
        <header className="flex items-center justify-between">
          <div>
            <p className="text-lg font-semibold text-[#f0f6fc]">Honeytools</p>
            <p className="text-xs uppercase tracking-[0.2em] text-[#8b949e]">agent safety tripwires</p>
          </div>
          <Link
            href="/dashboard"
            className="rounded-lg border border-[#30363d] px-4 py-2 text-sm font-medium text-[#c9d1d9] transition hover:border-[#58a6ff] hover:text-[#f0f6fc]"
          >
            Open dashboard
          </Link>
        </header>

        <section className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div className="space-y-6">
            <span className="inline-flex items-center rounded-full border border-[#30363d] bg-[#161b22] px-3 py-1 text-xs font-medium text-[#79c0ff]">
              Honeytools: lightweight tripwires for agent toolchains
            </span>
            <h1 className="text-balance text-4xl font-semibold leading-tight text-[#f0f6fc] sm:text-5xl">
              Catch off-rail agent behavior before it touches sensitive systems.
            </h1>
            <p className="max-w-xl text-lg leading-relaxed text-[#8b949e]">
              Honeytools gives engineering teams practical visibility into what autonomous agents do in production. Track file access, API calls, and command execution with tripwire alerts tuned for real workflows.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <CheckoutButton />
              <Link
                href="#pricing"
                className="rounded-lg border border-[#30363d] px-5 py-3 text-sm font-semibold text-[#c9d1d9] transition hover:border-[#58a6ff] hover:text-[#f0f6fc]"
              >
                View pricing
              </Link>
            </div>
            <ul className="grid gap-2 text-sm text-[#8b949e] sm:grid-cols-2">
              <li className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#3fb950]" />
                Real-time webhook ingestion
              </li>
              <li className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#3fb950]" />
                Rules for risky command patterns
              </li>
              <li className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#3fb950]" />
                Alerts on sensitive file access
              </li>
              <li className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#3fb950]" />
                Dashboards tuned for developers
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-[#30363d] bg-[#161b22] p-6">
            <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-[#8b949e]">What teams monitor</h2>
            <div className="mt-5 space-y-4 text-sm">
              <div className="rounded-lg border border-[#30363d] bg-[#0d1117] p-4">
                <p className="inline-flex items-center gap-2 font-medium text-[#f0f6fc]">
                  <FileSearch className="h-4 w-4 text-[#79c0ff]" />
                  File access tripwires
                </p>
                <p className="mt-2 text-[#8b949e]">Detect reads to `.env`, credentials, SSH keys, and internal config paths.</p>
              </div>
              <div className="rounded-lg border border-[#30363d] bg-[#0d1117] p-4">
                <p className="inline-flex items-center gap-2 font-medium text-[#f0f6fc]">
                  <Webhook className="h-4 w-4 text-[#79c0ff]" />
                  API call tripwires
                </p>
                <p className="mt-2 text-[#8b949e]">Spot calls to admin routes, metadata endpoints, or internal-only services.</p>
              </div>
              <div className="rounded-lg border border-[#30363d] bg-[#0d1117] p-4">
                <p className="inline-flex items-center gap-2 font-medium text-[#f0f6fc]">
                  <TerminalSquare className="h-4 w-4 text-[#79c0ff]" />
                  Command execution tripwires
                </p>
                <p className="mt-2 text-[#8b949e]">Flag destructive shell patterns before they become incidents.</p>
              </div>
            </div>
          </div>
        </section>

        <section id="problem" className="space-y-5">
          <h2 className="text-3xl font-semibold text-[#f0f6fc]">The problem: agents are autonomous, observability is lagging.</h2>
          <p className="max-w-4xl text-base leading-relaxed text-[#8b949e]">
            Product teams are shipping multi-step agent toolchains into production, but most monitoring still assumes predictable user requests. When an agent drifts, retries aggressively, or touches sensitive resources, teams often discover it through downstream failures rather than immediate signals.
          </p>
          <div className="grid gap-4 md:grid-cols-3">
            <article className="rounded-xl border border-[#30363d] bg-[#161b22] p-5">
              <p className="inline-flex items-center gap-2 font-medium text-[#f0f6fc]">
                <Eye className="h-4 w-4 text-[#79c0ff]" />
                Blind spots in production
              </p>
              <p className="mt-2 text-sm text-[#8b949e]">Teams cannot quickly answer which files an agent touched or what commands it attempted.</p>
            </article>
            <article className="rounded-xl border border-[#30363d] bg-[#161b22] p-5">
              <p className="inline-flex items-center gap-2 font-medium text-[#f0f6fc]">
                <ShieldAlert className="h-4 w-4 text-[#79c0ff]" />
                Late incident detection
              </p>
              <p className="mt-2 text-sm text-[#8b949e]">By the time alerts fire in generic monitoring systems, agent behavior has already caused damage.</p>
            </article>
            <article className="rounded-xl border border-[#30363d] bg-[#161b22] p-5">
              <p className="inline-flex items-center gap-2 font-medium text-[#f0f6fc]">
                <Webhook className="h-4 w-4 text-[#79c0ff]" />
                Heavy enterprise tooling
              </p>
              <p className="mt-2 text-sm text-[#8b949e]">Existing options are overbuilt for smaller teams that just need focused guardrails and visibility.</p>
            </article>
          </div>
        </section>

        <section id="solution" className="space-y-5">
          <h2 className="text-3xl font-semibold text-[#f0f6fc]">The solution: focused tripwires for risky operations.</h2>
          <p className="max-w-4xl text-base leading-relaxed text-[#8b949e]">
            Honeytools is built for startup and mid-size engineering teams deploying AI workflows. Instrument your agent runtime with a lightweight SDK, send tripwire events to a single endpoint, and get high-signal alerts in one dashboard.
          </p>
          <div className="grid gap-4 md:grid-cols-2">
            <article className="rounded-xl border border-[#30363d] bg-[#161b22] p-5">
              <h3 className="text-lg font-semibold text-[#f0f6fc]">Signal that matters</h3>
              <p className="mt-2 text-sm text-[#8b949e]">
                Rules tuned for real attack and drift patterns: sensitive file probes, metadata API access, command bursts, and dangerous shell invocations.
              </p>
            </article>
            <article className="rounded-xl border border-[#30363d] bg-[#161b22] p-5">
              <h3 className="text-lg font-semibold text-[#f0f6fc]">Built for fast teams</h3>
              <p className="mt-2 text-sm text-[#8b949e]">
                No heavy deployment footprint. Start with webhook monitoring and upgrade to deeper automation once your baseline controls are in place.
              </p>
            </article>
          </div>
        </section>

        <section id="pricing" className="rounded-2xl border border-[#30363d] bg-[#161b22] p-6 md:p-8">
          <div className="grid gap-8 md:grid-cols-[1.2fr_0.8fr] md:items-center">
            <div className="space-y-3">
              <h2 className="text-3xl font-semibold text-[#f0f6fc]">Simple pricing for production visibility</h2>
              <p className="text-[#8b949e]">
                Start with one protected workspace and monitor your production toolchains without adding enterprise security overhead.
              </p>
              <ul className="space-y-2 text-sm text-[#c9d1d9]">
                <li>Real-time dashboard for file/API/command telemetry</li>
                <li>Risk scoring and alert prioritization</li>
                <li>Webhook ingestion endpoint for agent runtimes</li>
                <li>Critical alert email forwarding (optional SMTP)</li>
              </ul>
            </div>
            <div className="rounded-xl border border-[#58a6ff]/40 bg-[#0d1117] p-6">
              <p className="text-xs uppercase tracking-[0.16em] text-[#8b949e]">Starter</p>
              <p className="mt-2 text-4xl font-semibold text-[#f0f6fc]">
                $15<span className="text-base font-medium text-[#8b949e]">/mo</span>
              </p>
              <p className="mt-2 text-sm text-[#8b949e]">For engineering teams shipping AI-driven internal tools and customer workflows.</p>
              <div className="mt-5">
                <CheckoutButton label="Unlock protected dashboard" className="w-full justify-center" />
              </div>
            </div>
          </div>
        </section>

        <section id="faq" className="space-y-5">
          <h2 className="text-3xl font-semibold text-[#f0f6fc]">FAQ</h2>
          <div className="space-y-3">
            {faq.map((entry) => (
              <article key={entry.question} className="rounded-xl border border-[#30363d] bg-[#161b22] p-5">
                <h3 className="text-base font-semibold text-[#f0f6fc]">{entry.question}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#8b949e]">{entry.answer}</p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
