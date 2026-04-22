import { mkdir, readFile, writeFile } from "fs/promises";
import { join } from "path";
import { randomUUID } from "crypto";
import { AlertRecord, AgentActivityEvent, TripwireRule } from "@/lib/types";

const DATA_DIR = join(process.cwd(), "data");
const TRIPWIRES_FILE = join(DATA_DIR, "tripwires.json");
const ALERTS_FILE = join(DATA_DIR, "alerts.json");
const ACTIVITY_FILE = join(DATA_DIR, "activity-log.json");

async function ensureDataDir(): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
}

async function readJsonFile<T>(filePath: string, fallback: T): Promise<T> {
  await ensureDataDir();

  try {
    const raw = await readFile(filePath, "utf-8");
    return JSON.parse(raw) as T;
  } catch {
    await writeFile(filePath, JSON.stringify(fallback, null, 2), "utf-8");
    return fallback;
  }
}

async function writeJsonFile<T>(filePath: string, value: T): Promise<void> {
  await ensureDataDir();
  await writeFile(filePath, JSON.stringify(value, null, 2), "utf-8");
}

export async function listTripwires(): Promise<TripwireRule[]> {
  const tripwires = await readJsonFile<TripwireRule[]>(TRIPWIRES_FILE, []);
  return tripwires.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function createTripwire(
  input: Omit<TripwireRule, "id" | "createdAt" | "updatedAt">
): Promise<TripwireRule> {
  const tripwires = await listTripwires();
  const now = new Date().toISOString();
  const next: TripwireRule = {
    ...input,
    id: randomUUID(),
    createdAt: now,
    updatedAt: now
  };

  tripwires.unshift(next);
  await writeJsonFile(TRIPWIRES_FILE, tripwires);
  return next;
}

export async function updateTripwire(
  id: string,
  patch: Partial<Omit<TripwireRule, "id" | "createdAt">>
): Promise<TripwireRule | null> {
  const tripwires = await listTripwires();
  const index = tripwires.findIndex((item) => item.id === id);

  if (index === -1) {
    return null;
  }

  const current = tripwires[index];
  const next: TripwireRule = {
    ...current,
    ...patch,
    updatedAt: new Date().toISOString()
  };

  tripwires[index] = next;
  await writeJsonFile(TRIPWIRES_FILE, tripwires);
  return next;
}

export async function deleteTripwire(id: string): Promise<boolean> {
  const tripwires = await listTripwires();
  const filtered = tripwires.filter((item) => item.id !== id);

  if (filtered.length === tripwires.length) {
    return false;
  }

  await writeJsonFile(TRIPWIRES_FILE, filtered);
  return true;
}

export async function listAlerts(limit = 100): Promise<AlertRecord[]> {
  const alerts = await readJsonFile<AlertRecord[]>(ALERTS_FILE, []);
  return alerts.sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, limit);
}

export async function createAlert(
  input: Omit<AlertRecord, "id" | "createdAt" | "status">
): Promise<AlertRecord> {
  const alerts = await listAlerts(5000);
  const next: AlertRecord = {
    ...input,
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    status: "open"
  };

  alerts.unshift(next);
  await writeJsonFile(ALERTS_FILE, alerts.slice(0, 5000));
  return next;
}

export async function acknowledgeAlert(id: string): Promise<AlertRecord | null> {
  const alerts = await listAlerts(5000);
  const index = alerts.findIndex((item) => item.id === id);

  if (index === -1) {
    return null;
  }

  const current = alerts[index];
  const next: AlertRecord = {
    ...current,
    status: "acknowledged",
    acknowledgedAt: new Date().toISOString()
  };

  alerts[index] = next;
  await writeJsonFile(ALERTS_FILE, alerts);
  return next;
}

export async function listActivity(limit = 200): Promise<AgentActivityEvent[]> {
  const activity = await readJsonFile<AgentActivityEvent[]>(ACTIVITY_FILE, []);
  return activity.sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, limit);
}

export async function appendActivity(
  event: Omit<AgentActivityEvent, "id" | "createdAt">
): Promise<AgentActivityEvent> {
  const activity = await listActivity(5000);
  const next: AgentActivityEvent = {
    ...event,
    id: randomUUID(),
    createdAt: new Date().toISOString()
  };

  activity.unshift(next);
  await writeJsonFile(ACTIVITY_FILE, activity.slice(0, 5000));
  return next;
}

export async function getDashboardStats(): Promise<{
  openAlerts: number;
  totalTripwires: number;
  blockedActions: number;
  recentEvents: number;
}> {
  const [alerts, tripwires, activity] = await Promise.all([
    listAlerts(5000),
    listTripwires(),
    listActivity(5000)
  ]);

  return {
    openAlerts: alerts.filter((alert) => alert.status === "open").length,
    totalTripwires: tripwires.length,
    blockedActions: alerts.filter((alert) => alert.action === "block").length,
    recentEvents: activity.length
  };
}
