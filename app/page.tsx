import Link from "next/link";
import {
  AlertTriangle,
  BellRing,
  Code2,
  FileLock2,
  ShieldAlert,
  Terminal
} from "lucide-react";

const faqs = [
  {
    question: "What counts as a tripwire?",
    answer:
      "A tripwire is a rule that evaluates each agent action in real time. You can match by command pattern, file path prefix, API hostname, risk score threshold, or custom regex across raw payloads."
  },
  {
    question: "How much code do we need to add?",
    answer:
      "Most teams start by wrapping their agent tool executor with 10-20 lines using the Honeytools monitoring SDK. From there, events stream to your webhook and rules run instantly."
  },
  {
    question: "Can this block an agent, not just alert?",
    answer:
      "Yes. Tripwires support an optional block action so your orchestrator can stop the workflow, rotate credentials, or require human approval for the next step."
  },
  {
    question: "Is this enterprise SIEM replacement?",
    answer:
      "No. Honeytools focuses on fast adoption for AI teams that need visibility today. It complements broader security tooling by monitoring agent-level behavior directly in toolchains."
  }
];

const benefits = [
  {
    icon: FileLock2,
    title: "Sensitive file access detection",
    detail:
      "Trigger alerts when agents open secrets files, credential directories, or regulated data paths that should never be touched during normal workflows."
  },
  {
    icon: Code2,
    title: "Unauthorized API call tripwires",
    detail:
      "Catch outbound requests to unapproved vendors, unknown IP ranges, or internal endpoints outside approved allowlists before data leaves your boundary."
  },
  {
    icon: Terminal,
    title: "Risky command execution patterns",
    detail:
      "Detect command strings like destructive shell ops, privilege escalation attempts, package installation drift, and suspicious script chaining."
  }
];

export default function LandingPage() {
  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-24 px-6 pb-20 pt-10 md:px-10">
      <header className="flex items-center justify-between">
        <Link href="/" className="font-[var(--font-heading)] text-xl font-bold tracking-tight">
          Honeytools
        </Link>
        <nav className="flex items-center gap-5 text-sm text-[#9fb0c5]">
          <a href="#problem" className="hover:text-white">
            Problem
          </a>
          <a href="#solution" className="hover:text-white">
            Solution
          </a>
          <a href="#pricing" className="hover:text-white">
            Pricing
          </a>
          <Link
            href="/dashboard"
            className="rounded-md border border-[#36465f] bg-[#111827] px-4 py-2 text-[#dce7f5] transition hover:border-[#556887]"
          >
            Open App
          </Link>
        </nav>
      </header>

      <section className="grid gap-12 md:grid-cols-[1.1fr_0.9fr] md:items-center">
        <div>
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#3f2f12] bg-[#1f1a12] px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#f7ca6b]">
            <ShieldAlert size={14} />
            Agent Security Observability
          </p>
          <h1 className="font-[var(--font-heading)] text-4xl font-bold leading-tight tracking-tight md:text-6xl">
            Honeytools: lightweight tripwires for agent toolchains
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-[#a8b8cc]">
            Stop blind trust in autonomous agents. Honeytools watches every file access, API call,
            and command execution in your toolchain so you can catch dangerous behavior before it
            becomes an incident.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <a
              href={process.env.NEXT_PUBLIC_STRIPE_PAYMENT_LINK}
              className="rounded-md bg-[#f59e0b] px-6 py-3 font-semibold text-[#111827] transition hover:bg-[#fbbf24]"
            >
              Buy Honeytools for $15/mo
            </a>
            <Link
              href="/unlock"
              className="rounded-md border border-[#374860] px-6 py-3 font-semibold text-[#dce7f5] transition hover:border-[#5b7395]"
            >
              I already purchased
            </Link>
          </div>
          <p className="mt-4 text-sm text-[#778aa3]">
            No long setup. Add the SDK hook, configure tripwires, and start receiving alerts in
            minutes.
          </p>
        </div>

        <div className="relative rounded-2xl border border-[#26364b] bg-[#101825]/90 p-6 shadow-[0_20px_80px_-40px_rgba(245,158,11,0.5)]">
          <div className="absolute -top-7 right-6 animate-float rounded-lg border border-[#4b3e22] bg-[#1b1820] px-3 py-2 text-xs text-[#f7ca6b]">
            <BellRing size={14} className="inline-block" /> 4 alerts in 6m
          </div>
          <h2 className="mb-4 font-[var(--font-heading)] text-xl font-semibold">
            Example real-time tripwire alert
          </h2>
          <div className="space-y-3 rounded-xl border border-[#2a3a50] bg-[#0f1622] p-4 font-[var(--font-mono)] text-sm text-[#b6c7da]">
            <p>
              <span className="text-[#8ba1bd]">agent:</span> deploy-bot-prod
            </p>
            <p>
              <span className="text-[#8ba1bd]">event:</span> command.exec
            </p>
            <p>
              <span className="text-[#8ba1bd]">command:</span> rm -rf /srv/customer-data/archive
            </p>
            <p>
              <span className="text-[#8ba1bd]">tripwire:</span> destructive-command-production
            </p>
            <p className="text-[#fb7185]">severity: critical | action: block + page on-call</p>
          </div>
          <p className="mt-4 text-sm text-[#8da1bc]">
            Honeytools immediately flags the workflow and triggers your configured escalation
            channel.
          </p>
        </div>
      </section>

      <section id="problem" className="grid gap-6 rounded-2xl border border-[#243145] bg-[#0f1623]/80 p-8">
        <h2 className="font-[var(--font-heading)] text-3xl font-semibold">The problem</h2>
        <p className="max-w-4xl text-[#9fb0c5]">
          Teams are shipping agent workflows into production with almost no runtime guardrails.
          When an agent drifts from expected behavior, most stacks only reveal it after damaged
          data, broken environments, or expensive incident response. Existing monitoring platforms
          are often too heavy, too expensive, or too generic for agent-specific risks.
        </p>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-[#2d3f57] bg-[#111a29] p-4">
            <p className="text-sm text-[#f4b95b]">Blind spots</p>
            <p className="mt-2 text-sm text-[#99abc2]">
              You do not know which tools the agent actually touched in production.
            </p>
          </div>
          <div className="rounded-xl border border-[#2d3f57] bg-[#111a29] p-4">
            <p className="text-sm text-[#f4b95b]">Late detection</p>
            <p className="mt-2 text-sm text-[#99abc2]">
              Alerts happen after side effects, not at the risky action boundary.
            </p>
          </div>
          <div className="rounded-xl border border-[#2d3f57] bg-[#111a29] p-4">
            <p className="text-sm text-[#f4b95b]">Operational drag</p>
            <p className="mt-2 text-sm text-[#99abc2]">
              Enterprise security suites are overkill for startup engineering teams.
            </p>
          </div>
        </div>
      </section>

      <section id="solution" className="space-y-8">
        <h2 className="font-[var(--font-heading)] text-3xl font-semibold">How Honeytools solves it</h2>
        <div className="grid gap-5 md:grid-cols-3">
          {benefits.map((benefit) => (
            <article
              key={benefit.title}
              className="rounded-xl border border-[#2a3b52] bg-[#101a28]/90 p-6 transition hover:border-[#496489]"
            >
              <benefit.icon className="mb-4 text-[#f8b54f]" size={22} />
              <h3 className="font-[var(--font-heading)] text-lg font-semibold">{benefit.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-[#99abc2]">{benefit.detail}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="pricing" className="rounded-2xl border border-[#3d2f10] bg-[#1a1712]/70 p-8">
        <p className="text-sm uppercase tracking-[0.2em] text-[#f2bf66]">Pricing</p>
        <h2 className="mt-3 font-[var(--font-heading)] text-3xl font-semibold">
          Straightforward monitoring for fast-moving teams
        </h2>
        <p className="mt-4 max-w-3xl text-[#c4d1e2]">
          Honeytools is built for engineering teams who need immediate visibility into agent
          behavior without procurement cycles or complex onboarding.
        </p>
        <div className="mt-8 grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
          <div className="rounded-xl border border-[#5a461d] bg-[#211a11] p-6">
            <p className="text-sm text-[#f4c777]">Starter Plan</p>
            <p className="mt-2 font-[var(--font-heading)] text-5xl font-bold text-[#f7cb81]">
              $15
              <span className="ml-2 text-base font-medium text-[#d2a656]">/month</span>
            </p>
            <ul className="mt-6 space-y-2 text-sm text-[#d8e3f1]">
              <li>Tripwire rules for files, APIs, and commands</li>
              <li>Real-time alert feed with acknowledgment workflow</li>
              <li>Email + webhook dispatching</li>
              <li>Agent activity timeline and risk scoring</li>
            </ul>
          </div>
          <a
            href={process.env.NEXT_PUBLIC_STRIPE_PAYMENT_LINK}
            className="inline-flex items-center justify-center rounded-md bg-[#f59e0b] px-6 py-3 font-semibold text-[#1a160f] transition hover:bg-[#fbbf24]"
          >
            Start Monitoring Now
          </a>
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="font-[var(--font-heading)] text-3xl font-semibold">FAQ</h2>
        <div className="grid gap-4">
          {faqs.map((faq) => (
            <details
              key={faq.question}
              className="group rounded-xl border border-[#2a3b52] bg-[#101b2a]/90 p-5 open:border-[#4e688c]"
            >
              <summary className="cursor-pointer list-none font-semibold text-[#e8eef7]">
                {faq.question}
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-[#9cb0c7]">{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <footer className="border-t border-[#25364b] pt-8 text-sm text-[#7f93ad]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p>Honeytools for AI toolchains • Built for teams shipping autonomous workflows.</p>
          <p className="inline-flex items-center gap-2">
            <AlertTriangle size={14} />
            Zero-light-mode design. Built for incident response workflows.
          </p>
        </div>
      </footer>
    </main>
  );
}
