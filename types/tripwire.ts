export type TripwireEventType = "file_access" | "api_call" | "command_exec";

export type OperationStatus = "success" | "failure" | "blocked";

export type AlertSeverity = "critical" | "high" | "medium" | "low";

export type AlertStatus = "open" | "acknowledged" | "resolved";

export interface TripwireEvent {
  id: string;
  workspaceId: string;
  agentId: string;
  eventType: TripwireEventType;
  status: OperationStatus;
  target: string;
  timestamp: string;
  metadata?: Record<string, string | number | boolean | null>;
  sourceIp?: string;
}

export interface TripwireAlert {
  id: string;
  workspaceId: string;
  eventId: string;
  severity: AlertSeverity;
  status: AlertStatus;
  ruleId: string;
  title: string;
  description: string;
  createdAt: string;
}

export interface TripwireWebhookPayload {
  workspaceId: string;
  agentId: string;
  eventType: TripwireEventType;
  status?: OperationStatus;
  target: string;
  timestamp?: string;
  metadata?: Record<string, string | number | boolean | null>;
}

export interface DashboardMetricPoint {
  bucketStart: string;
  events: number;
  alerts: number;
}

export interface DashboardSummary {
  generatedAt: string;
  lookbackHours: number;
  totals: {
    events: number;
    alerts: number;
    blocked: number;
    byType: Record<TripwireEventType, number>;
  };
  timeline: DashboardMetricPoint[];
  alerts: TripwireAlert[];
  recentEvents: TripwireEvent[];
}

export interface PurchaseRecord {
  sessionId: string;
  email?: string;
  status: "pending" | "paid";
  createdAt: string;
  paidAt?: string;
}
