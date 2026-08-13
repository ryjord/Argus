import { Flame, Snowflake, Wind } from "lucide-react";
import { Panel } from "./panel";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import type { HVACStatus } from "@/lib/simulation/types";

function Mode({
  active,
  icon,
  label,
  activeClassName,
}: {
  active: boolean;
  icon: React.ReactNode;
  label: string;
  activeClassName: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-1 flex-col items-center gap-1 rounded-md border border-border py-2.5 text-center transition-colors",
        active ? activeClassName : "text-muted-foreground/50",
      )}
    >
      {icon}
      <span className="text-[11px] font-medium">{label}</span>
      <span className="nameplate text-[9px]">{active ? "on" : "off"}</span>
    </div>
  );
}

export function HvacPanel({ hvac }: { hvac: HVACStatus }) {
  return (
    <Panel label="HVAC" id="SYS-01">
      <div className="flex gap-2">
        <Mode
          active={hvac.heating}
          icon={<Flame className="size-4" />}
          label="Heating"
          activeClassName="border-metric-temperature/40 bg-metric-temperature/10 text-metric-temperature"
        />
        <Mode
          active={hvac.cooling}
          icon={<Snowflake className="size-4" />}
          label="Cooling"
          activeClassName="border-metric-occupancy/40 bg-metric-occupancy/10 text-metric-occupancy"
        />
        <Mode
          active={hvac.ventilating}
          icon={<Wind className="size-4" />}
          label="Vent"
          activeClassName="border-metric-humidity/40 bg-metric-humidity/10 text-metric-humidity"
        />
      </div>

      <div className="mt-3.5 space-y-1.5">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Fan speed</span>
          <span className="font-mono tabular-nums text-foreground">{hvac.fanSpeedPct}%</span>
        </div>
        <Progress value={hvac.fanSpeedPct} className="h-1.5" />
      </div>

      <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
        <span>Instantaneous draw</span>
        <span className="font-mono tabular-nums text-foreground">{hvac.powerKw.toFixed(2)} kW</span>
      </div>
    </Panel>
  );
}
