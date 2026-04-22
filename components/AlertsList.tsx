"use client";

import { useEffect, useMemo, useState } from "react";
import Pusher from "pusher-js";
import { AlertTriangle, CheckCheck } from "lucide-react";
import { AlertRecord } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const severityVariant: Record<AlertRecord["severity"], "low" | "medium" | "high" | "critical"> = {
  low: "low",
  medium: "medium",
  high: "high",
  critical: "critical"
};

const statusVariant: Record<AlertRecord["status"], "open" | "acknowledged"> = {
  open: "open",
  acknowledged: "acknowledged"
};

interface AlertsListProps {
  initialAlerts: AlertRecord[];
}

export function AlertsList({ initialAlerts }: AlertsListProps) {
  const [alerts, setAlerts] = useState<AlertRecord[]>(initialAlerts);
  const [loading, setLoading] = useState(false);

  async function loadAlerts() {
    setLoading(true);
    const response = await fetch("/api/alerts?limit=120", { cache: "no-store" });

    if (response.ok) {
      const payload = (await response.json()) as { alerts: AlertRecord[] };
      setAlerts(payload.alerts);
    }

    setLoading(false);
  }

  useEffect(() => {
    const interval = setInterval(() => {
      void loadAlerts();
    }, 8000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const key = process.env.NEXT_PUBLIC_PUSHER_KEY;
    const cluster = process.env.NEXT_PUBLIC_PUSHER_CLUSTER;

    if (!key || !cluster) {
      return;
    }

    const pusher = new Pusher(key, { cluster });
    const channelName = process.env.NEXT_PUBLIC_PUSHER_CHANNEL ?? "honeytools-alerts";
    const channel = pusher.subscribe(channelName);

    channel.bind("new-alert", () => {
      void loadAlerts();
    });

    return () => {
      pusher.unsubscribe(channelName);
      pusher.disconnect();
    };
  }, []);

  const openCount = useMemo(
    () => alerts.filter((alert) => alert.status === "open").length,
    [alerts]
  );

  async function acknowledge(alertId: string) {
    const response = await fetch("/api/alerts", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ alertId })
    });

    if (response.ok) {
      await loadAlerts();
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle size={18} className="text-[#f4b250]" />
          Alert Feed
        </CardTitle>
        <CardDescription>
          {openCount} open alerts across your latest monitored agent activity.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? <p className="mb-3 text-sm text-[#98acc3]">Refreshing alerts...</p> : null}
        {alerts.length === 0 ? (
          <p className="text-sm text-[#98acc3]">No alerts yet. Your tripwires are quiet right now.</p>
        ) : (
          <ul className="space-y-3">
            {alerts.map((alert) => (
              <li key={alert.id} className="rounded-lg border border-[#2a3b52] bg-[#0f1825] p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-[#eaf1f8]">{alert.tripwireName}</p>
                    <p className="mt-1 text-sm text-[#98adc6]">{alert.reason}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                      <Badge variant={severityVariant[alert.severity]}>{alert.severity}</Badge>
                      <Badge variant={statusVariant[alert.status]}>{alert.status}</Badge>
                      <Badge variant="default">{alert.action}</Badge>
                      <code className="rounded bg-[#0b1220] px-2 py-1 text-[#8cb0d9]">{alert.agentId}</code>
                    </div>
                    <p className="mt-2 text-xs text-[#7d91ab]">
                      {new Date(alert.createdAt).toLocaleString()}
                    </p>
                  </div>
                  {alert.status === "open" ? (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        void acknowledge(alert.id);
                      }}
                    >
                      <CheckCheck size={15} className="mr-1" />
                      Acknowledge
                    </Button>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
