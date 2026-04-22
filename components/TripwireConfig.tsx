"use client";

import { useEffect, useMemo, useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ShieldPlus, Trash2 } from "lucide-react";
import { TripwireRule } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

const schema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  description: z.string().min(8, "Description must be at least 8 characters"),
  scope: z.enum(["file", "api", "command", "custom"]),
  pattern: z.string().min(2, "Pattern must be at least 2 characters"),
  severity: z.enum(["low", "medium", "high", "critical"]),
  action: z.enum(["alert", "block"]),
  enabled: z.boolean()
});

type FormValues = z.infer<typeof schema>;

const defaultValues: FormValues = {
  name: "",
  description: "",
  scope: "command",
  pattern: "",
  severity: "high",
  action: "alert",
  enabled: true
};

const severityToVariant: Record<TripwireRule["severity"], "low" | "medium" | "high" | "critical"> = {
  low: "low",
  medium: "medium",
  high: "high",
  critical: "critical"
};

export function TripwireConfig() {
  const [tripwires, setTripwires] = useState<TripwireRule[]>([]);
  const [isLoadingList, setIsLoadingList] = useState(true);
  const [requestError, setRequestError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues
  });

  const enabled = watch("enabled");

  async function loadTripwires() {
    setIsLoadingList(true);
    const response = await fetch("/api/tripwires", { cache: "no-store" });

    if (!response.ok) {
      setRequestError("Unable to load tripwires.");
      setIsLoadingList(false);
      return;
    }

    const payload = (await response.json()) as { tripwires: TripwireRule[] };
    setTripwires(payload.tripwires);
    setIsLoadingList(false);
  }

  useEffect(() => {
    void loadTripwires();
  }, []);

  const sortedTripwires = useMemo(
    () => [...tripwires].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    [tripwires]
  );

  const onSubmit = async (values: FormValues) => {
    setRequestError(null);

    const response = await fetch("/api/tripwires", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values)
    });

    if (!response.ok) {
      setRequestError("Could not create tripwire. Check your values and try again.");
      return;
    }

    reset(defaultValues);
    await loadTripwires();
  };

  const onToggle = async (tripwire: TripwireRule, nextEnabled: boolean) => {
    const response = await fetch("/api/tripwires", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: tripwire.id, enabled: nextEnabled })
    });

    if (response.ok) {
      await loadTripwires();
    }
  };

  const onDelete = async (tripwireId: string) => {
    const response = await fetch(`/api/tripwires?id=${tripwireId}`, {
      method: "DELETE"
    });

    if (response.ok) {
      await loadTripwires();
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldPlus size={18} className="text-[#f4b250]" />
            Create Tripwire
          </CardTitle>
          <CardDescription>
            Define patterns that should never happen in your normal agent workflows.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Tripwire name</Label>
              <Input id="name" placeholder="Destructive command in production" {...register("name")} />
              {errors.name ? <p className="text-xs text-[#ff8fab]">{errors.name.message}</p> : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Prevent irreversible shell operations in live environments."
                {...register("description")}
              />
              {errors.description ? (
                <p className="text-xs text-[#ff8fab]">{errors.description.message}</p>
              ) : null}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="scope">Scope</Label>
                <Select id="scope" {...register("scope")}>
                  <option value="file">File access</option>
                  <option value="api">API call</option>
                  <option value="command">Command execution</option>
                  <option value="custom">Custom event regex</option>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="severity">Severity</Label>
                <Select id="severity" {...register("severity")}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="pattern">Pattern</Label>
              <Input
                id="pattern"
                placeholder="Example: /rm\\s+-rf/i or /etc/secrets"
                {...register("pattern")}
              />
              {errors.pattern ? <p className="text-xs text-[#ff8fab]">{errors.pattern.message}</p> : null}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="action">Action</Label>
                <Select id="action" {...register("action")}>
                  <option value="alert">Alert only</option>
                  <option value="block">Block + alert</option>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Enabled</Label>
                <div className="flex h-10 items-center rounded-md border border-[#34465d] px-3">
                  <Switch checked={enabled} onCheckedChange={(next) => setValue("enabled", next)} />
                  <span className="ml-3 text-sm text-[#9db1c9]">
                    {enabled ? "Rule is active" : "Rule is paused"}
                  </span>
                </div>
              </div>
            </div>

            {requestError ? <p className="text-sm text-[#ff8fab]">{requestError}</p> : null}

            <Button type="submit" disabled={isSubmitting} className="w-full">
              {isSubmitting ? "Saving..." : "Save tripwire"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Active Tripwires</CardTitle>
          <CardDescription>
            Review and manage the rules currently protecting your agent toolchains.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoadingList ? (
            <p className="text-sm text-[#94a7be]">Loading tripwires...</p>
          ) : sortedTripwires.length === 0 ? (
            <p className="text-sm text-[#94a7be]">
              No tripwires yet. Create your first rule to start catching risky agent behavior.
            </p>
          ) : (
            <ul className="space-y-3">
              {sortedTripwires.map((tripwire) => (
                <li key={tripwire.id} className="rounded-lg border border-[#2d3e55] bg-[#0f1825] p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-[#e8eef7]">{tripwire.name}</p>
                      <p className="mt-1 text-sm text-[#9db0c7]">{tripwire.description}</p>
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <Badge variant={severityToVariant[tripwire.severity]}>{tripwire.severity}</Badge>
                        <Badge variant="default">{tripwire.scope}</Badge>
                        <Badge variant="default">{tripwire.action}</Badge>
                        <code className="rounded bg-[#0b1220] px-2 py-1 text-xs text-[#8cb0d9]">
                          {tripwire.pattern}
                        </code>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={tripwire.enabled}
                        onCheckedChange={(next) => {
                          void onToggle(tripwire, next);
                        }}
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          void onDelete(tripwire.id);
                        }}
                      >
                        <Trash2 size={16} />
                      </Button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
