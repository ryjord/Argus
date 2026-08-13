"use client";

import { useEffect, useState } from "react";
import { Download, Moon, Pause, RotateCcw, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";
import { ZONE_LIST } from "@/lib/simulation/zones";
import type { EnvironmentSignal, ScenarioId, ZoneType } from "@/lib/simulation/types";
import type { SimSpeed } from "@/hooks/use-building-simulation";

const SIGNAL_COPY: Record<EnvironmentSignal, { label: string; className: string }> = {
  nominal: { label: "Nominal", className: "bg-status-good" },
  caution: { label: "Caution", className: "bg-status-warning" },
  alert: { label: "Alert", className: "bg-status-critical" },
  night: { label: "Night mode", className: "bg-metric-occupancy" },
};

const SCENARIOS: { id: ScenarioId; label: string }[] = [
  { id: "normal", label: "Normal operation" },
  { id: "heatwave", label: "Inject: heatwave" },
  { id: "cold-snap", label: "Inject: cold snap" },
  { id: "full-occupancy", label: "Inject: full occupancy" },
  { id: "sensor-fault", label: "Inject: sensor fault" },
];

export function DashboardHeader({
  zoneId,
  onZoneChange,
  scenario,
  onScenarioChange,
  signal,
  speed,
  onSpeedChange,
  onExport,
  onReset,
}: {
  zoneId: ZoneType;
  onZoneChange: (z: ZoneType) => void;
  scenario: ScenarioId;
  onScenarioChange: (s: ScenarioId) => void;
  signal: EnvironmentSignal;
  speed: SimSpeed;
  onSpeedChange: (s: SimSpeed) => void;
  onExport: () => void;
  onReset: () => void;
}) {
  const { resolvedTheme, setTheme } = useTheme();
  // `clock` is null only until the first client-side tick — reused below as
  // the "mounted" signal so the theme icon doesn't render a guess the server
  // couldn't have made, without a second, purpose-built setState-in-effect.
  const [clock, setClock] = useState<string | null>(null);

  useEffect(() => {
    const update = () => setClock(new Date().toLocaleTimeString("en-GB", { hour12: false }));
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, []);

  const sig = SIGNAL_COPY[signal];

  return (
    <header className="border-b border-border bg-card/50">
      <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <span className={cn("relative flex size-2.5 shrink-0 rounded-full", sig.className)}>
            <span
              className={cn(
                "absolute inline-flex h-full w-full animate-ping rounded-full opacity-60",
                sig.className,
              )}
            />
          </span>
          <div>
            <h1 className="text-sm font-semibold tracking-tight text-foreground">Argus</h1>
            <p className="nameplate text-[10px] text-muted-foreground">
              simulated bms &middot; {sig.label} &middot; {clock ?? "--:--:--"}
            </p>
          </div>
        </div>

        <div className="flex flex-1 flex-wrap items-center gap-2 sm:justify-end">
          <Select value={zoneId} onValueChange={(v) => onZoneChange(v as ZoneType)}>
            <SelectTrigger size="sm" className="w-49 font-mono text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ZONE_LIST.map((z) => (
                <SelectItem key={z.id} value={z.id} className="text-xs">
                  {z.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={scenario} onValueChange={(v) => onScenarioChange(v as ScenarioId)}>
            <SelectTrigger size="sm" className="w-[180px] font-mono text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SCENARIOS.map((s) => (
                <SelectItem key={s.id} value={s.id} className="text-xs">
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <ToggleGroup
            type="single"
            size="sm"
            value={String(speed)}
            onValueChange={(v) => v && onSpeedChange(Number(v) as SimSpeed)}
            className="rounded-md border border-border"
          >
            <ToggleGroupItem value="0" aria-label="Pause" className="h-8 px-2">
              <Pause className="size-3.5" />
            </ToggleGroupItem>
            <ToggleGroupItem
              value="1"
              aria-label="1x speed"
              className="h-8 px-2.5 font-mono text-xs"
            >
              1&times;
            </ToggleGroupItem>
            <ToggleGroupItem
              value="2"
              aria-label="2x speed"
              className="h-8 px-2.5 font-mono text-xs"
            >
              2&times;
            </ToggleGroupItem>
            <ToggleGroupItem
              value="4"
              aria-label="4x speed"
              className="h-8 px-2.5 font-mono text-xs"
            >
              4&times;
            </ToggleGroupItem>
          </ToggleGroup>

          <Button
            size="icon"
            variant="outline"
            className="size-8"
            onClick={onReset}
            title="Restart simulation"
          >
            <RotateCcw className="size-3.5" />
          </Button>

          <Button
            size="icon"
            variant="outline"
            className="size-8"
            onClick={onExport}
            title="Export history as CSV"
          >
            <Download className="size-3.5" />
          </Button>

          <Button
            size="icon"
            variant="outline"
            className="size-8"
            onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
            title="Toggle theme"
          >
            {clock !== null && resolvedTheme === "dark" ? (
              <Sun className="size-3.5" />
            ) : (
              <Moon className="size-3.5" />
            )}
          </Button>
        </div>
      </div>
    </header>
  );
}
