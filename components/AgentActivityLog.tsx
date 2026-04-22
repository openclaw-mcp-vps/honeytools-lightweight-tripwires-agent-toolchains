"use client";

import { useEffect, useState } from "react";
import { ActivitySquare } from "lucide-react";
import { AgentActivityEvent } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface AgentActivityLogProps {
  initialActivity: AgentActivityEvent[];
}

export function AgentActivityLog({ initialActivity }: AgentActivityLogProps) {
  const [activity, setActivity] = useState<AgentActivityEvent[]>(initialActivity);

  useEffect(() => {
    const interval = setInterval(() => {
      void (async () => {
        const response = await fetch("/api/activity?limit=160", { cache: "no-store" });
        if (!response.ok) return;
        const payload = (await response.json()) as { activity: AgentActivityEvent[] };
        setActivity(payload.activity);
      })();
    }, 9000);

    return () => clearInterval(interval);
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ActivitySquare size={18} className="text-[#85b6ff]" />
          Agent Activity Log
        </CardTitle>
        <CardDescription>
          Timeline of the latest tool interactions collected from your webhook.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {activity.length === 0 ? (
          <p className="text-sm text-[#98acc3]">
            No activity ingested yet. Send events to `/api/webhooks/agent-activity` to populate this log.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-separate border-spacing-y-2 text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wide text-[#7f93ad]">
                  <th className="pb-1">Timestamp</th>
                  <th className="pb-1">Agent</th>
                  <th className="pb-1">Type</th>
                  <th className="pb-1">Target</th>
                  <th className="pb-1">Risk</th>
                </tr>
              </thead>
              <tbody>
                {activity.map((item) => {
                  const target = item.filePath ?? item.apiHost ?? item.command ?? "(none)";
                  return (
                    <tr key={item.id} className="rounded-md border border-[#2a3a50] bg-[#0f1825]">
                      <td className="rounded-l-md px-3 py-2 text-[#a8bad1]">
                        {new Date(item.createdAt).toLocaleString()}
                      </td>
                      <td className="px-3 py-2 text-[#d5e0ee]">{item.agentId}</td>
                      <td className="px-3 py-2">
                        <Badge variant="default">{item.type}</Badge>
                      </td>
                      <td className="max-w-[280px] px-3 py-2 font-[var(--font-mono)] text-xs text-[#93acd0]">
                        {target}
                      </td>
                      <td className="rounded-r-md px-3 py-2 text-[#dce8f8]">
                        {item.riskScore ?? "-"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
