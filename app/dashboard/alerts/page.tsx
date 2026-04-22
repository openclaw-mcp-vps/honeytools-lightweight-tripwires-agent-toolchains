import { AgentActivityLog } from "@/components/AgentActivityLog";
import { AlertsList } from "@/components/AlertsList";
import { listActivity, listAlerts } from "@/lib/data-store";

export const dynamic = "force-dynamic";

export default async function AlertsPage() {
  const [alerts, activity] = await Promise.all([listAlerts(140), listActivity(100)]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[var(--font-heading)] text-3xl font-bold tracking-tight">Alerts & Timeline</h1>
        <p className="mt-2 max-w-3xl text-[#99adc6]">
          Investigate tripwire violations, acknowledge handled incidents, and correlate with raw
          agent activity from your webhook stream.
        </p>
      </div>
      <AlertsList initialAlerts={alerts} />
      <AgentActivityLog initialActivity={activity} />
    </div>
  );
}
