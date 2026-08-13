import { Wrench } from "lucide-react";
import { Panel } from "./panel";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { MaintenanceComponent } from "@/lib/simulation/types";

export function MaintenancePanel({
  components,
  onService,
}: {
  components: MaintenanceComponent[];
  onService: (id: MaintenanceComponent["id"]) => void;
}) {
  return (
    <Panel label="Predictive maintenance" id="PDM">
      <ul className="space-y-3">
        {components.map((c) => {
          const pct = Math.min(100, (c.hours / c.serviceIntervalHours) * 100);
          const due = pct >= 100;
          const soon = pct >= 85 && !due;
          return (
            <li key={c.id}>
              <div className="flex items-center justify-between text-xs">
                <span className="text-foreground/90">{c.label}</span>
                <span className="font-mono tabular-nums text-muted-foreground">
                  {Math.round(c.hours)}h / {c.serviceIntervalHours}h
                </span>
              </div>
              <div className="mt-1 flex items-center gap-2">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-border">
                  <div
                    className={cn(
                      "h-full rounded-full transition-[width] duration-500 ease-out",
                      due ? "bg-status-critical" : soon ? "bg-status-warning" : "bg-status-good",
                    )}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                {due ? (
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-6 gap-1 px-2 text-[11px]"
                    onClick={() => onService(c.id)}
                  >
                    <Wrench className="size-3" /> Service
                  </Button>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
