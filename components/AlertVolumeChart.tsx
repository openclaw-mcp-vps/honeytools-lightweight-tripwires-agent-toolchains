"use client";

import { AlertRecord } from "@/lib/types";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

interface AlertVolumeChartProps {
  alerts: AlertRecord[];
}

export function AlertVolumeChart({ alerts }: AlertVolumeChartProps) {
  const byDay = alerts.reduce<Record<string, number>>((acc, alert) => {
    const day = alert.createdAt.slice(0, 10);
    acc[day] = (acc[day] ?? 0) + 1;
    return acc;
  }, {});

  const data = Object.entries(byDay)
    .map(([day, count]) => ({ day, count }))
    .sort((a, b) => a.day.localeCompare(b.day))
    .slice(-10);

  if (data.length === 0) {
    return (
      <div className="flex h-[260px] items-center justify-center rounded-xl border border-[#27374e] bg-[#101b2a] text-sm text-[#8ea1b8]">
        Alert trend appears after your first webhook-triggered alerts.
      </div>
    );
  }

  return (
    <div className="h-[260px] rounded-xl border border-[#27374e] bg-[#101b2a] p-3">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ left: 8, right: 8, top: 16, bottom: 8 }}>
          <CartesianGrid stroke="#233349" strokeDasharray="3 3" />
          <XAxis dataKey="day" tick={{ fill: "#8ea1b8", fontSize: 12 }} />
          <YAxis allowDecimals={false} tick={{ fill: "#8ea1b8", fontSize: 12 }} />
          <Tooltip
            contentStyle={{
              background: "#0f1724",
              border: "1px solid #31445f",
              borderRadius: "8px",
              color: "#dce8f8"
            }}
          />
          <Line type="monotone" dataKey="count" stroke="#f59e0b" strokeWidth={3} dot={{ r: 3 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
