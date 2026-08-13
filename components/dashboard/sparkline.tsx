"use client";

import { Area, AreaChart, ResponsiveContainer, YAxis } from "recharts";

interface SparklineProps {
  data: number[];
  color: string;
  domain?: [number, number];
}

/** A small inline trend trace for a stat tile — decorative support for a
 * value that is already labeled and numbered beside it, so it carries no
 * axes, ticks or tooltip of its own. The fill is a flat, low-opacity tint of
 * the line color rather than a top-to-bottom gradient — at 32px tall a
 * gradient's fade compresses into what reads as a solid block, especially
 * on a light surface. */
export function Sparkline({ data, color, domain }: SparklineProps) {
  const points = data.map((v, i) => ({ i, v }));

  return (
    <ResponsiveContainer width="100%" height={32}>
      <AreaChart data={points} margin={{ top: 3, right: 0, bottom: 0, left: 0 }}>
        <YAxis hide domain={domain ?? ["dataMin - 1", "dataMax + 1"]} />
        <Area
          type="monotone"
          dataKey="v"
          stroke={color}
          strokeWidth={1.5}
          fill={color}
          fillOpacity={0.12}
          dot={false}
          isAnimationActive
          animationDuration={450}
          animationEasing="ease-out"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
