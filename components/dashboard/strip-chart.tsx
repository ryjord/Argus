"use client";

import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Panel } from "./panel";
import { cn } from "@/lib/utils";
import type { HistoryPoint } from "@/lib/simulation/types";

type MetricKey = "temperature" | "humidity" | "light" | "powerKw";

const METRICS: Record<
  MetricKey,
  { label: string; unit: string; color: string; format: (v: number) => string }
> = {
  temperature: {
    label: "Temp",
    unit: "°C",
    color: "var(--metric-temperature)",
    format: (v) => v.toFixed(1),
  },
  humidity: {
    label: "Humidity",
    unit: "%RH",
    color: "var(--metric-humidity)",
    format: (v) => v.toFixed(1),
  },
  light: {
    label: "Light",
    unit: "%",
    color: "var(--metric-light)",
    format: (v) => (v * 100).toFixed(0),
  },
  powerKw: {
    label: "Power",
    unit: "kW",
    color: "var(--metric-energy)",
    format: (v) => v.toFixed(2),
  },
};

function CustomTooltip({
  active,
  payload,
  metric,
}: {
  active?: boolean;
  payload?: Array<{ payload: HistoryPoint }>;
  metric: MetricKey;
}) {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload;
  const def = METRICS[metric];
  const raw = point[metric];
  return (
    <div className="rounded-md border border-border bg-popover px-2.5 py-1.5 text-xs shadow-md">
      <div className="text-muted-foreground">
        {new Date(point.timestamp).toLocaleTimeString("en-GB", { hour12: false })}
      </div>
      <div className="font-mono font-semibold tabular-nums" style={{ color: def.color }}>
        {def.format(raw)} {def.unit}
      </div>
    </div>
  );
}

export function StripChart({ history }: { history: HistoryPoint[] }) {
  const [metric, setMetric] = useState<MetricKey>("temperature");
  const def = METRICS[metric];

  const data = useMemo(() => history.map((p) => ({ ...p })), [history]);
  const gradientId = "strip-fill";

  return (
    <Panel
      label="Strip recorder"
      id="REC-01"
      action={
        <div className="flex gap-1" role="tablist" aria-label="Recorded metric">
          {(Object.keys(METRICS) as MetricKey[]).map((key) => (
            <button
              key={key}
              role="tab"
              aria-selected={metric === key}
              onClick={() => setMetric(key)}
              className={cn(
                "nameplate rounded px-2 py-1 text-[10px] transition-colors",
                metric === key
                  ? "bg-accent text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
              style={metric === key ? { color: METRICS[key].color } : undefined}
            >
              {METRICS[key].label}
            </button>
          ))}
        </div>
      }
    >
      <div className="relative rounded-md border border-border bg-background/40 p-2 shadow-[inset_0_1px_4px_rgba(0,0,0,0.25)]">
        {data.length < 2 ? (
          <div className="flex h-55 items-center justify-center text-xs text-muted-foreground">
            Recording — chart fills in as readings arrive.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: -12 }}>
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={def.color} stopOpacity={0.28} />
                  <stop offset="100%" stopColor={def.color} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 5" vertical={false} />
              <XAxis
                dataKey="timestamp"
                tickFormatter={(v) =>
                  new Date(v).toLocaleTimeString("en-GB", {
                    hour12: false,
                    minute: "2-digit",
                    second: "2-digit",
                  })
                }
                tick={{
                  fill: "var(--muted-foreground)",
                  fontSize: 10,
                  fontFamily: "var(--font-plex-mono)",
                }}
                axisLine={{ stroke: "var(--border)" }}
                tickLine={false}
                minTickGap={40}
              />
              <YAxis
                tick={{
                  fill: "var(--muted-foreground)",
                  fontSize: 10,
                  fontFamily: "var(--font-plex-mono)",
                }}
                tickFormatter={(v: number) => v.toFixed(1)}
                axisLine={false}
                tickLine={false}
                width={46}
                domain={["dataMin - 1", "dataMax + 1"]}
              />
              <Tooltip
                content={<CustomTooltip metric={metric} />}
                cursor={{ stroke: "var(--muted-foreground)", strokeDasharray: "3 3" }}
              />
              <ReferenceLine
                x={data[data.length - 1]?.timestamp}
                stroke={def.color}
                strokeOpacity={0.5}
              />
              <Area
                type="monotone"
                dataKey={metric}
                stroke={def.color}
                strokeWidth={2}
                fill={`url(#${gradientId})`}
                dot={false}
                activeDot={{ r: 3, fill: def.color, stroke: "var(--background)", strokeWidth: 2 }}
                isAnimationActive
                animationDuration={350}
                animationEasing="ease-out"
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
        <div className="pointer-events-none absolute right-3 top-3 flex items-center gap-1.5">
          <span className="relative flex size-1.5">
            <span
              className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-60"
              style={{ backgroundColor: def.color }}
            />
            <span
              className="relative inline-flex size-1.5 rounded-full"
              style={{ backgroundColor: def.color }}
            />
          </span>
          <span className="nameplate text-[9px] text-muted-foreground">recording</span>
        </div>
      </div>
    </Panel>
  );
}
