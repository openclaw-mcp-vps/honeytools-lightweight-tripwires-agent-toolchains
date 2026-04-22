export type AgentEventType = "file_access" | "api_call" | "command_exec";

export type TripwireScope = "file" | "api" | "command" | "custom";

export type AlertSeverity = "low" | "medium" | "high" | "critical";

export type AlertAction = "alert" | "block";

export type AlertStatus = "open" | "acknowledged";

export interface AgentActivityEvent {
  id: string;
  agentId: string;
  workflowId?: string;
  type: AgentEventType;
  filePath?: string;
  apiHost?: string;
  command?: string;
  riskScore?: number;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

export interface TripwireRule {
  id: string;
  name: string;
  description: string;
  scope: TripwireScope;
  pattern: string;
  severity: AlertSeverity;
  action: AlertAction;
  enabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AlertRecord {
  id: string;
  tripwireId: string;
  tripwireName: string;
  eventId: string;
  agentId: string;
  severity: AlertSeverity;
  action: AlertAction;
  reason: string;
  status: AlertStatus;
  createdAt: string;
  acknowledgedAt?: string;
}

export interface TripwireMatch {
  tripwire: TripwireRule;
  reason: string;
}
