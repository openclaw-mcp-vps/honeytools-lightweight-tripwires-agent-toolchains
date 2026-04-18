import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import type {
  DashboardSummary,
  PurchaseRecord,
  TripwireAlert,
  TripwireEvent,
  TripwireEventType
} from "@/types/tripwire";

interface HoneytoolsDatabase {
  purchases: PurchaseRecord[];
  tripwireEvents: TripwireEvent[];
  alerts: TripwireAlert[];
}

const databaseDir = path.join(process.cwd(), "data");
const databasePath = path.join(databaseDir, "honeytools-db.json");

const defaultDatabase: HoneytoolsDatabase = {
  purchases: [],
  tripwireEvents: [],
  alerts: []
};

let writeQueue: Promise<unknown> = Promise.resolve();

async function ensureDatabaseFile(): Promise<void> {
  await mkdir(databaseDir, { recursive: true });

  try {
    await readFile(databasePath, "utf-8");
  } catch {
    await writeFile(databasePath, JSON.stringify(defaultDatabase, null, 2), "utf-8");
  }
}

async function readDatabase(): Promise<HoneytoolsDatabase> {
  await ensureDatabaseFile();

  const raw = await readFile(databasePath, "utf-8");
  const parsed = JSON.parse(raw) as Partial<HoneytoolsDatabase>;

  return {
    purchases: parsed.purchases ?? [],
    tripwireEvents: parsed.tripwireEvents ?? [],
    alerts: parsed.alerts ?? []
  };
}

async function writeDatabase(database: HoneytoolsDatabase): Promise<void> {
  const tempPath = `${databasePath}.${randomUUID()}.tmp`;
  await writeFile(tempPath, JSON.stringify(database, null, 2), "utf-8");
  await rename(tempPath, databasePath);
}

async function withDatabaseMutation<T>(
  mutator: (database: HoneytoolsDatabase) => Promise<T> | T
): Promise<T> {
  const op = writeQueue.then(async () => {
    const database = await readDatabase();
    const value = await mutator(database);
    await writeDatabase(database);
    return value;
  });

  writeQueue = op.then(() => undefined, () => undefined);

  return op;
}

export async function recordPendingPurchase(sessionId: string, email?: string): Promise<PurchaseRecord> {
  return withDatabaseMutation((database) => {
    const existing = database.purchases.find((purchase) => purchase.sessionId === sessionId);

    if (existing) {
      if (email) {
        existing.email = email;
      }
      return existing;
    }

    const purchase: PurchaseRecord = {
      sessionId,
      email,
      status: "pending",
      createdAt: new Date().toISOString()
    };

    database.purchases.push(purchase);
    return purchase;
  });
}

export async function markPurchasePaid(sessionId: string): Promise<PurchaseRecord | null> {
  return withDatabaseMutation((database) => {
    const purchase = database.purchases.find((entry) => entry.sessionId === sessionId);

    if (!purchase) {
      return null;
    }

    purchase.status = "paid";
    purchase.paidAt = new Date().toISOString();

    return purchase;
  });
}

export async function getPurchase(sessionId: string): Promise<PurchaseRecord | null> {
  const database = await readDatabase();
  return database.purchases.find((purchase) => purchase.sessionId === sessionId) ?? null;
}

export async function appendTripwireEvent(event: TripwireEvent): Promise<TripwireEvent> {
  return withDatabaseMutation((database) => {
    database.tripwireEvents.push(event);

    if (database.tripwireEvents.length > 6000) {
      database.tripwireEvents.splice(0, database.tripwireEvents.length - 6000);
    }

    return event;
  });
}

export async function appendAlerts(alerts: TripwireAlert[]): Promise<void> {
  if (!alerts.length) {
    return;
  }

  await withDatabaseMutation((database) => {
    database.alerts.push(...alerts);

    if (database.alerts.length > 4000) {
      database.alerts.splice(0, database.alerts.length - 4000);
    }
  });
}

export async function listRecentEventsForWorkspace(
  workspaceId: string,
  limit = 250,
  lookbackMinutes = 60
): Promise<TripwireEvent[]> {
  const database = await readDatabase();
  const cutoff = Date.now() - lookbackMinutes * 60 * 1000;

  return database.tripwireEvents
    .filter(
      (event) =>
        event.workspaceId === workspaceId &&
        Number.isFinite(new Date(event.timestamp).getTime()) &&
        new Date(event.timestamp).getTime() >= cutoff
    )
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, limit);
}

function buildHourlyBuckets(lookbackHours: number): Map<string, { events: number; alerts: number }> {
  const buckets = new Map<string, { events: number; alerts: number }>();
  const now = new Date();
  now.setMinutes(0, 0, 0);

  for (let i = lookbackHours - 1; i >= 0; i -= 1) {
    const bucket = new Date(now.getTime() - i * 60 * 60 * 1000).toISOString();
    buckets.set(bucket, { events: 0, alerts: 0 });
  }

  return buckets;
}

function normalizeToHour(isoTimestamp: string): string {
  const date = new Date(isoTimestamp);
  date.setMinutes(0, 0, 0);
  return date.toISOString();
}

export async function getDashboardSummary(lookbackHours = 72): Promise<DashboardSummary> {
  const boundedLookback = Math.min(Math.max(lookbackHours, 12), 168);
  const database = await readDatabase();

  const now = Date.now();
  const windowStart = now - boundedLookback * 60 * 60 * 1000;

  const events = database.tripwireEvents
    .filter((event) => new Date(event.timestamp).getTime() >= windowStart)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  const alerts = database.alerts
    .filter((alert) => new Date(alert.createdAt).getTime() >= windowStart)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const byType: Record<TripwireEventType, number> = {
    file_access: 0,
    api_call: 0,
    command_exec: 0
  };

  for (const event of events) {
    byType[event.eventType] += 1;
  }

  const timelineMap = buildHourlyBuckets(boundedLookback);

  for (const event of events) {
    const bucket = normalizeToHour(event.timestamp);
    const point = timelineMap.get(bucket);
    if (point) {
      point.events += 1;
    }
  }

  for (const alert of alerts) {
    const bucket = normalizeToHour(alert.createdAt);
    const point = timelineMap.get(bucket);
    if (point) {
      point.alerts += 1;
    }
  }

  return {
    generatedAt: new Date().toISOString(),
    lookbackHours: boundedLookback,
    totals: {
      events: events.length,
      alerts: alerts.length,
      blocked: events.filter((event) => event.status === "blocked").length,
      byType
    },
    timeline: Array.from(timelineMap.entries()).map(([bucketStart, values]) => ({
      bucketStart,
      events: values.events,
      alerts: values.alerts
    })),
    alerts: alerts.slice(0, 40),
    recentEvents: events.slice(0, 50)
  };
}
