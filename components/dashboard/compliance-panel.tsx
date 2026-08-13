import { Panel } from "./panel";
import { StatusPill } from "./status-pill";
import type { ComplianceCheck } from "@/lib/simulation/types";

export function CompliancePanel({ checks }: { checks: ComplianceCheck[] }) {
  const allClear = checks.every((c) => c.level === "compliant");

  return (
    <Panel label="Compliance" id="REG">
      <ul className="space-y-2.5">
        {checks.map((c, i) => (
          <li key={c.id} className="flex items-start justify-between gap-3 text-xs">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-muted-foreground">
                <span className="nameplate text-[9px] text-muted-foreground/60">
                  REG-{String(i + 1).padStart(2, "0")}
                </span>
                <span className="truncate">{c.regulation}</span>
              </div>
              <p className="mt-0.5 text-foreground/80">{c.requirement}</p>
            </div>
            <StatusPill level={c.level} />
          </li>
        ))}
      </ul>
      {allClear ? (
        <p className="mt-3 border-t border-border pt-2.5 text-xs text-status-good">
          All monitored regulations currently met.
        </p>
      ) : null}
    </Panel>
  );
}
