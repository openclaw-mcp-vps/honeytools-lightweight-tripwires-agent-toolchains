import { AgentActivityEvent, TripwireMatch, TripwireRule } from "@/lib/types";

function asRegex(pattern: string): RegExp {
  const isWrapped = pattern.startsWith("/") && pattern.endsWith("/") && pattern.length > 2;

  if (isWrapped) {
    return new RegExp(pattern.slice(1, -1), "i");
  }

  const escaped = pattern.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(escaped, "i");
}

export function evaluateTripwires(
  event: AgentActivityEvent,
  tripwires: TripwireRule[]
): TripwireMatch[] {
  const matches: TripwireMatch[] = [];

  for (const tripwire of tripwires) {
    if (!tripwire.enabled) {
      continue;
    }

    const regex = asRegex(tripwire.pattern);

    if (tripwire.scope === "file" && event.type === "file_access") {
      const candidate = event.filePath ?? "";
      if (regex.test(candidate)) {
        matches.push({
          tripwire,
          reason: `File path matched pattern ${tripwire.pattern}`
        });
      }
    }

    if (tripwire.scope === "api" && event.type === "api_call") {
      const candidate = event.apiHost ?? "";
      if (regex.test(candidate)) {
        matches.push({
          tripwire,
          reason: `API host matched pattern ${tripwire.pattern}`
        });
      }
    }

    if (tripwire.scope === "command" && event.type === "command_exec") {
      const candidate = event.command ?? "";
      if (regex.test(candidate)) {
        matches.push({
          tripwire,
          reason: `Command matched pattern ${tripwire.pattern}`
        });
      }
    }

    if (tripwire.scope === "custom") {
      const candidate = JSON.stringify(event);
      if (regex.test(candidate)) {
        matches.push({
          tripwire,
          reason: `Raw event payload matched custom pattern ${tripwire.pattern}`
        });
      }
    }
  }

  return matches;
}
