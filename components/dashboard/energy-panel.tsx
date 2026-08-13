"use client";

import { RadialBar, RadialBarChart, PolarAngleAxis } from "recharts";
import { Panel } from "./panel";
import type { EnergyMetrics } from "@/lib/simulation/types";

function efficiencyColor(score: number) {
  if (score >= 80) return "var(--status-good)";
  if (score >= 60) return "var(--status-warning)";
  return "var(--status-critical)";
}

export function EnergyPanel({ energy }: { energy: EnergyMetrics }) {
  const color = efficiencyColor(energy.efficiencyScore);
  const data = [{ name: "efficiency", value: energy.efficiencyScore, fill: color }];

  return (
    <Panel label="Energy & sustainability" id="SYS-02">
      <div className="flex items-center gap-4">
        <div className="relative size-23 shrink-0">
          <RadialBarChart
            width={92}
            height={92}
            innerRadius={32}
            outerRadius={44}
            startAngle={90}
            endAngle={-270}
            data={data}
          >
            <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
            <RadialBar
              dataKey="value"
              cornerRadius={4}
              background={{ fill: "var(--border)" }}
              isAnimationActive
              animationDuration={500}
              animationEasing="ease-out"
            />
          </RadialBarChart>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-mono text-lg font-semibold tabular-nums" style={{ color }}>
              {Math.round(energy.efficiencyScore)}
            </span>
            <span className="nameplate text-[8px] text-muted-foreground">score</span>
          </div>
        </div>

        <dl className="grid flex-1 grid-cols-1 gap-y-1.5 text-xs">
          <div className="flex items-center justify-between">
            <dt className="text-muted-foreground">Cumulative use</dt>
            <dd className="font-mono tabular-nums text-foreground">
              {energy.cumulativeKwh.toFixed(2)} kWh
            </dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="text-muted-foreground">Running cost</dt>
            <dd className="font-mono tabular-nums text-foreground">£{energy.costGbp.toFixed(2)}</dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="text-muted-foreground">Carbon</dt>
            <dd className="font-mono tabular-nums text-foreground">
              {energy.carbonKg.toFixed(2)} kg CO₂e
            </dd>
          </div>
        </dl>
      </div>
    </Panel>
  );
}
