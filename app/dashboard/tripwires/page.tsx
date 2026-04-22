import { TripwireConfig } from "@/components/TripwireConfig";

export const dynamic = "force-dynamic";

export default function TripwiresPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[var(--font-heading)] text-3xl font-bold tracking-tight">Tripwire Rules</h1>
        <p className="mt-2 max-w-3xl text-[#99adc6]">
          Configure deterministic guardrails for high-risk tool usage patterns across file access,
          API traffic, command execution, and custom event payloads.
        </p>
      </div>
      <TripwireConfig />
    </div>
  );
}
