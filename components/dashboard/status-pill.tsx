import { AlertOctagon, AlertTriangle, CheckCircle2, Info } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AlertLevel, ComplianceLevel } from "@/lib/simulation/types";

type Level = AlertLevel | ComplianceLevel | "compliant";

const LEVEL_MAP: Record<string, { label: string; className: string; Icon: typeof Info }> = {
  info: { label: "Info", className: "text-status-good bg-status-good/10", Icon: Info },
  compliant: {
    label: "Compliant",
    className: "text-status-good bg-status-good/10",
    Icon: CheckCircle2,
  },
  good: { label: "Nominal", className: "text-status-good bg-status-good/10", Icon: CheckCircle2 },
  warning: {
    label: "Warning",
    className: "text-status-warning bg-status-warning/10",
    Icon: AlertTriangle,
  },
  serious: {
    label: "Serious",
    className: "text-status-serious bg-status-serious/10",
    Icon: AlertTriangle,
  },
  critical: {
    label: "Critical",
    className: "text-status-critical bg-status-critical/10",
    Icon: AlertOctagon,
  },
  violation: {
    label: "Violation",
    className: "text-status-critical bg-status-critical/10",
    Icon: AlertOctagon,
  },
};

export function StatusPill({ level, label }: { level: Level; label?: string }) {
  const entry = LEVEL_MAP[level] ?? LEVEL_MAP.info;
  const Icon = entry.Icon;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium",
        entry.className,
      )}
    >
      <Icon className="size-3" aria-hidden />
      {label ?? entry.label}
    </span>
  );
}
