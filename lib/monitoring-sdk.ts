import { z } from "zod";

const monitorEventSchema = z.object({
  agentId: z.string().min(1),
  workflowId: z.string().optional(),
  type: z.enum(["file_access", "api_call", "command_exec"]),
  filePath: z.string().optional(),
  apiHost: z.string().optional(),
  command: z.string().optional(),
  riskScore: z.number().min(0).max(100).optional(),
  metadata: z.record(z.unknown()).optional()
});

export type MonitorEventInput = z.infer<typeof monitorEventSchema>;

export interface HoneytoolsClientOptions {
  webhookUrl: string;
  apiKey?: string;
  timeoutMs?: number;
}

export class HoneytoolsClient {
  private webhookUrl: string;
  private apiKey?: string;
  private timeoutMs: number;

  constructor(options: HoneytoolsClientOptions) {
    this.webhookUrl = options.webhookUrl;
    this.apiKey = options.apiKey;
    this.timeoutMs = options.timeoutMs ?? 4000;
  }

  async send(input: MonitorEventInput): Promise<void> {
    const event = monitorEventSchema.parse(input);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const response = await fetch(this.webhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(this.apiKey ? { "x-honeytools-key": this.apiKey } : {})
        },
        body: JSON.stringify(event),
        signal: controller.signal
      });

      if (!response.ok) {
        const errorBody = await response.text();
        throw new Error(`Honeytools webhook failed: ${response.status} ${errorBody}`);
      }
    } finally {
      clearTimeout(timer);
    }
  }

  trackFileAccess(agentId: string, filePath: string, metadata?: Record<string, unknown>) {
    return this.send({
      agentId,
      type: "file_access",
      filePath,
      metadata
    });
  }

  trackApiCall(agentId: string, apiHost: string, metadata?: Record<string, unknown>) {
    return this.send({
      agentId,
      type: "api_call",
      apiHost,
      metadata
    });
  }

  trackCommand(agentId: string, command: string, metadata?: Record<string, unknown>) {
    return this.send({
      agentId,
      type: "command_exec",
      command,
      metadata
    });
  }
}
