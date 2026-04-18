import { randomUUID } from "node:crypto";
import type {
  OperationStatus,
  TripwireEventType,
  TripwireWebhookPayload
} from "@/types/tripwire";

interface TrackOperation {
  target: string;
  status?: OperationStatus;
  metadata?: Record<string, string | number | boolean | null>;
  timestamp?: string;
}

interface HoneytoolsTripwireClientConfig {
  endpoint: string;
  workspaceId: string;
  agentId: string;
  secret?: string;
  timeoutMs?: number;
}

export class HoneytoolsTripwireClient {
  private endpoint: string;
  private workspaceId: string;
  private agentId: string;
  private secret?: string;
  private timeoutMs: number;

  constructor(config: HoneytoolsTripwireClientConfig) {
    this.endpoint = config.endpoint;
    this.workspaceId = config.workspaceId;
    this.agentId = config.agentId;
    this.secret = config.secret;
    this.timeoutMs = config.timeoutMs ?? 4000;
  }

  async trackFileAccess(payload: TrackOperation): Promise<void> {
    await this.track("file_access", payload);
  }

  async trackApiCall(payload: TrackOperation): Promise<void> {
    await this.track("api_call", payload);
  }

  async trackCommand(payload: TrackOperation): Promise<void> {
    await this.track("command_exec", payload);
  }

  private async track(eventType: TripwireEventType, payload: TrackOperation): Promise<void> {
    const body: TripwireWebhookPayload = {
      workspaceId: this.workspaceId,
      agentId: this.agentId,
      eventType,
      target: payload.target,
      status: payload.status ?? "success",
      timestamp: payload.timestamp,
      metadata: {
        ...payload.metadata,
        client_event_id: randomUUID()
      }
    };

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      await fetch(this.endpoint, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          ...(this.secret ? { "x-tripwire-secret": this.secret } : {})
        },
        body: JSON.stringify(body),
        signal: controller.signal
      });
    } finally {
      clearTimeout(timer);
    }
  }
}

export function createHoneytoolsTripwireClient(config: HoneytoolsTripwireClientConfig): HoneytoolsTripwireClient {
  return new HoneytoolsTripwireClient(config);
}
