import { AlertTriangle, ShieldAlert, ShieldX } from "lucide-react";
import { formatDistanceToNowStrict } from "date-fns";
import type { TripwireAlert } from "@/types/tripwire";

interface AlertsListProps {
  alerts: TripwireAlert[];
}

const severityStyles: Record<TripwireAlert["severity"], string> = {
  critical: "border-[#f85149]/40 bg-[#f85149]/10 text-[#ff7b72]",
  high: "border-[#db6d28]/40 bg-[#db6d28]/10 text-[#ffa657]",
  medium: "border-[#d29922]/40 bg-[#d29922]/10 text-[#e3b341]",
  low: "border-[#2f81f7]/40 bg-[#2f81f7]/10 text-[#79c0ff]"
};

const statusStyles: Record<TripwireAlert["status"], string> = {
  open: "text-[#ff7b72]",
  acknowledged: "text-[#e3b341]",
  resolved: "text-[#3fb950]"
};

function severityIcon(severity: TripwireAlert["severity"]): JSX.Element {
  if (severity === "critical") {
    return <ShieldX className="h-4 w-4" />;
  }

  if (severity === "high") {
    return <ShieldAlert className="h-4 w-4" />;
  }

  return <AlertTriangle className="h-4 w-4" />;
}

export default function AlertsList({ alerts }: AlertsListProps): JSX.Element {
  if (!alerts.length) {
    return (
      <div className="rounded-xl border border-[#30363d] bg-[#161b22] p-5 text-sm text-[#8b949e]">
        No alerts in this time window. Send events to <code className="text-[#79c0ff]">/api/webhooks/tripwire</code> to start monitoring.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {alerts.map((alert) => (
        <article
          key={alert.id}
          className="rounded-xl border border-[#30363d] bg-[#11161d] p-4 shadow-[0_0_0_1px_rgba(110,118,129,0.08)]"
        >
          <header className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span
                className={`inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-xs font-semibold uppercase tracking-wide ${severityStyles[alert.severity]}`}
              >
                {severityIcon(alert.severity)}
                {alert.severity}
              </span>
              <p className="text-sm font-semibold text-[#f0f6fc]">{alert.title}</p>
            </div>
            <p className="text-xs text-[#8b949e]">
              {formatDistanceToNowStrict(new Date(alert.createdAt), { addSuffix: true })}
            </p>
          </header>

          <p className="mt-2 text-sm text-[#c9d1d9]">{alert.description}</p>

          <footer className="mt-3 flex flex-wrap items-center gap-3 text-xs text-[#8b949e]">
            <span>Rule: {alert.ruleId}</span>
            <span className={statusStyles[alert.status]}>Status: {alert.status}</span>
          </footer>
        </article>
      ))}
    </div>
  );
}
