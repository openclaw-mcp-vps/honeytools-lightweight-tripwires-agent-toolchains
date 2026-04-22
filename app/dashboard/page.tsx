import { AlertCircle, LockKeyhole, TerminalSquare, Zap } from "lucide-react";
import { AlertVolumeChart } from "@/components/AlertVolumeChart";
import { AgentActivityLog } from "@/components/AgentActivityLog";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getDashboardStats, listActivity, listAlerts } from "@/lib/data-store";

export const dynamic = "force-dynamic";

export default async function DashboardHomePage() {
  const [stats, alerts, activity] = await Promise.all([
    getDashboardStats(),
    listAlerts(120),
    listActivity(50)
  ]);

  return (
    <div className="space-y-8">
      <section>
        <h1 className="font-[var(--font-heading)] text-3xl font-bold tracking-tight">
          Agent Toolchain Risk Monitor
        </h1>
        <p className="mt-2 max-w-3xl text-[#99adc6]">
          Honeytools continuously evaluates agent activity against your tripwire rules and raises
          alerts the moment behavior drifts from approved patterns.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Open Alerts</CardDescription>
            <CardTitle className="flex items-center justify-between text-3xl">
              {stats.openAlerts}
              <AlertCircle className="text-[#f8b45b]" size={20} />
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Tripwires Configured</CardDescription>
            <CardTitle className="flex items-center justify-between text-3xl">
              {stats.totalTripwires}
              <LockKeyhole className="text-[#9dc1ff]" size={20} />
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Blocked Actions</CardDescription>
            <CardTitle className="flex items-center justify-between text-3xl">
              {stats.blockedActions}
              <Zap className="text-[#ffa36a]" size={20} />
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Events Captured</CardDescription>
            <CardTitle className="flex items-center justify-between text-3xl">
              {stats.recentEvents}
              <TerminalSquare className="text-[#7ad3b0]" size={20} />
            </CardTitle>
          </CardHeader>
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Alert Volume Trend</CardTitle>
            <CardDescription>Daily alert frequency over the latest 10 days.</CardDescription>
          </CardHeader>
          <CardContent>
            <AlertVolumeChart alerts={alerts} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>SDK Quickstart</CardTitle>
            <CardDescription>
              Use this snippet to stream agent activity into Honeytools tripwire evaluation.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <pre className="overflow-x-auto rounded-lg border border-[#2a3b52] bg-[#0b1220] p-4 text-xs text-[#9cc0eb]">
              <code>{`import { HoneytoolsClient } from "@/lib/monitoring-sdk";

const monitor = new HoneytoolsClient({
  webhookUrl: "https://your-app.com/api/webhooks/agent-activity",
  apiKey: process.env.AGENT_WEBHOOK_TOKEN
});

await monitor.trackCommand("deploy-bot-prod", "rm -rf /srv/data", {
  environment: "production",
  actor: "release-pipeline"
});`}</code>
            </pre>
          </CardContent>
        </Card>
      </section>

      <AgentActivityLog initialActivity={activity} />
    </div>
  );
}
