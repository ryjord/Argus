import type { ReactNode } from "react";
import { Sparkline } from "./sparkline";
import { cn } from "@/lib/utils";

interface StatTileProps {
  label: string;
  value: string;
  unit?: string;
  status: string;
  icon: ReactNode;
  color: string;
  history: number[];
  stale?: boolean;
  className?: string;
}

export function StatTile({
  label,
  value,
  unit,
  status,
  icon,
  color,
  history,
  stale,
  className,
}: StatTileProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-lg border border-border bg-card/60 p-3.5",
        className,
      )}
      style={{ borderLeftColor: color, borderLeftWidth: 3 }}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-1.5 nameplate text-[10.5px] text-muted-foreground">
          <span style={{ color }}>{icon}</span>
          {label}
        </div>
        {stale ? (
          <span className="text-[10px] font-medium text-status-warning nameplate">stale</span>
        ) : null}
      </div>

      <div className="mt-2 flex items-baseline gap-1">
        <span className="font-mono text-[28px] font-semibold tabular-nums leading-none text-foreground">
          {value}
        </span>
        {unit ? <span className="text-sm text-muted-foreground">{unit}</span> : null}
      </div>

      <div className="mt-1 text-xs text-muted-foreground">{status}</div>

      <div className="mt-2 -mx-1">
        <Sparkline data={history} color={color} />
      </div>
    </div>
  );
}
