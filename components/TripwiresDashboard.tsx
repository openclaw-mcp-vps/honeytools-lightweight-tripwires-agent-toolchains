"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  FileCode2,
  LoaderCircle,
  ShieldAlert,
  TerminalSquare,
  Webhook
} from "lucide-react";
import { format } from "date-fns";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import AlertsList from "@/components/AlertsList";
import type { DashboardSummary } from "@/types/tripwire";

interface StatCardProps {
  title: string;
  value: string;
  detail: string;
  icon: React.ReactNode;
}

function StatCard({ title, value, detail, icon }: StatCardProps): JSX.Element {
  return (
    <article className="rounded-xl border border-[#30363d] bg-[#161b22] p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-wide text-[#8b949e]">{title}</p>
          <p className="mt-2 text-2xl font-semibold text-[#f0f6fc]">{value}</p>
        </div>
        <div className="rounded-md border border-[#30363d] bg-[#0d1117] p-2 text-[#79c0ff]">{icon}</div>
      </div>
      <p className="mt-2 text-xs text-[#8b949e]">{detail}</p>
    </article>
  );
}

function EmptyState(): JSX.Element {
  return (
    <div className="rounded-xl border border-dashed border-[#30363d] bg-[#11161d] p-6 text-sm text-[#8b949e]">
      No telemetry yet. Send events to <code className="text-[#79c0ff]">/api/webhooks/tripwire</code> and refresh this page.
    </div>
  );
}

export default function TripwiresDashboard(): JSX.Element {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const fetchSummary = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch("/api/dashboard/summary?lookbackHours=72", {
          cache: "no-store"
        });

        if (!response.ok) {
          throw new Error("Could not load dashboard summary.");
        }

        const data = (await response.json()) as DashboardSummary;

        if (active) {
          setSummary(data);
        }
      } catch (reason) {
        if (active) {
          setError(reason instanceof Error ? reason.message : "Unexpected error");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchSummary();
    const interval = setInterval(fetchSummary, 15000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  const chartData = useMemo(() => {
    if (!summary) {
      return [];
    }

    return summary.timeline.map((point) => ({
      ...point,
      label: format(new Date(point.bucketStart), "MMM d HH:mm")
    }));
  }, [summary]);

  if (loading && !summary) {
    return (
      <section className="rounded-2xl border border-[#30363d] bg-[#161b22] p-8 text-sm text-[#8b949e]">
        <p className="inline-flex items-center gap-2">
          <LoaderCircle className="h-4 w-4 animate-spin text-[#79c0ff]" />
          Loading telemetry dashboard...
        </p>
      </section>
    );
  }

  if (error && !summary) {
    return (
      <section className="rounded-2xl border border-[#f85149]/40 bg-[#f85149]/10 p-6 text-sm text-[#ff7b72]">
        {error}
      </section>
    );
  }

  if (!summary) {
    return <EmptyState />;
  }

  return (
    <section className="space-y-6">
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Events (72h)"
          value={String(summary.totals.events)}
          detail="All file, API, and command operations captured by your tripwire webhook"
          icon={<Activity className="h-5 w-5" />}
        />
        <StatCard
          title="Open Alerts"
          value={String(summary.alerts.filter((alert) => alert.status === "open").length)}
          detail="Unresolved alerts requiring review"
          icon={<ShieldAlert className="h-5 w-5" />}
        />
        <StatCard
          title="Blocked Ops"
          value={String(summary.totals.blocked)}
          detail="Operations denied by policy or runtime guardrails"
          icon={<AlertTriangle className="h-5 w-5" />}
        />
        <StatCard
          title="Command Execs"
          value={String(summary.totals.byType.command_exec)}
          detail="Shell command executions initiated by agents"
          icon={<TerminalSquare className="h-5 w-5" />}
        />
      </div>

      <div className="rounded-2xl border border-[#30363d] bg-[#161b22] p-5 md:p-6">
        <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-[#f0f6fc]">Risk trend</h2>
            <p className="text-sm text-[#8b949e]">Events and alerts over the last {summary.lookbackHours} hours</p>
          </div>
          <span className="rounded-full border border-[#30363d] px-3 py-1 text-xs text-[#8b949e]">
            Updated {format(new Date(summary.generatedAt), "MMM d, HH:mm:ss")}
          </span>
        </header>

        {chartData.length ? (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid stroke="#21262d" strokeDasharray="3 3" />
                <XAxis dataKey="label" minTickGap={48} tick={{ fill: "#8b949e", fontSize: 11 }} />
                <YAxis tick={{ fill: "#8b949e", fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0d1117",
                    borderColor: "#30363d",
                    color: "#c9d1d9"
                  }}
                />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="events"
                  stroke="#2f81f7"
                  fill="#2f81f7"
                  fillOpacity={0.22}
                  name="Events"
                />
                <Area
                  type="monotone"
                  dataKey="alerts"
                  stroke="#f85149"
                  fill="#f85149"
                  fillOpacity={0.16}
                  name="Alerts"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <EmptyState />
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <article className="rounded-xl border border-[#30363d] bg-[#161b22] p-4">
          <div className="mb-3 inline-flex rounded-md border border-[#30363d] bg-[#0d1117] p-2 text-[#79c0ff]">
            <FileCode2 className="h-5 w-5" />
          </div>
          <p className="text-sm font-semibold text-[#f0f6fc]">File access</p>
          <p className="mt-1 text-sm text-[#8b949e]">{summary.totals.byType.file_access} tracked reads/writes in the current window.</p>
        </article>

        <article className="rounded-xl border border-[#30363d] bg-[#161b22] p-4">
          <div className="mb-3 inline-flex rounded-md border border-[#30363d] bg-[#0d1117] p-2 text-[#79c0ff]">
            <Webhook className="h-5 w-5" />
          </div>
          <p className="text-sm font-semibold text-[#f0f6fc]">API calls</p>
          <p className="mt-1 text-sm text-[#8b949e]">{summary.totals.byType.api_call} outbound or internal API operations logged.</p>
        </article>

        <article className="rounded-xl border border-[#30363d] bg-[#161b22] p-4">
          <div className="mb-3 inline-flex rounded-md border border-[#30363d] bg-[#0d1117] p-2 text-[#79c0ff]">
            <TerminalSquare className="h-5 w-5" />
          </div>
          <p className="text-sm font-semibold text-[#f0f6fc]">Command execution</p>
          <p className="mt-1 text-sm text-[#8b949e]">{summary.totals.byType.command_exec} shell actions captured for policy checks.</p>
        </article>
      </div>

      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-[#f0f6fc]">Latest alerts</h2>
        <AlertsList alerts={summary.alerts} />
      </div>
    </section>
  );
}
