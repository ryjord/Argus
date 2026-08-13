import { AlertOctagon, AlertTriangle, Check, Info } from "lucide-react";
import { Panel } from "./panel";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Alert } from "@/lib/simulation/types";

const LEVEL_ICON = { info: Info, warning: AlertTriangle, critical: AlertOctagon } as const;
const LEVEL_CLASS = {
  info: "text-status-good",
  warning: "text-status-warning",
  critical: "text-status-critical",
} as const;

function timeOf(ts: number) {
  return new Date(ts).toLocaleTimeString("en-GB", { hour12: false });
}

export function AlertLog({
  alerts,
  onAcknowledge,
}: {
  alerts: Alert[];
  onAcknowledge: (id: string) => void;
}) {
  const activeCount = alerts.filter((a) => a.active).length;

  return (
    <Panel
      label="Alert log"
      id="LOG"
      action={
        activeCount > 0 ? (
          <span className="nameplate text-[10px] text-status-warning">{activeCount} active</span>
        ) : (
          <span className="nameplate text-[10px] text-status-good">clear</span>
        )
      }
    >
      {alerts.length === 0 ? (
        <p className="py-6 text-center text-xs text-muted-foreground">
          No events yet — the log fills as the building runs.
        </p>
      ) : (
        <ScrollArea className="h-55 pr-2">
          <ul className="space-y-1 font-mono text-[11px]">
            {alerts.map((a) => {
              const Icon = LEVEL_ICON[a.level];
              return (
                <li
                  key={a.id}
                  className={cn(
                    "flex items-start gap-2 rounded-md px-2 py-1.5",
                    a.active ? "bg-accent/60" : "opacity-45",
                  )}
                >
                  <Icon
                    className={cn("mt-0.5 size-3.5 shrink-0", LEVEL_CLASS[a.level])}
                    aria-hidden
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-muted-foreground">{timeOf(a.triggeredAt)}</span>
                      <span className="nameplate text-[9px] text-muted-foreground/60">
                        {a.source}
                      </span>
                    </div>
                    <p className="font-sans text-foreground/90">{a.message}</p>
                    {a.detail ? (
                      <p className="font-sans text-muted-foreground">{a.detail}</p>
                    ) : null}
                  </div>
                  {a.active ? (
                    <Button
                      size="icon"
                      variant="ghost"
                      className="size-6 shrink-0"
                      onClick={() => onAcknowledge(a.id)}
                      title="Acknowledge"
                    >
                      <Check className="size-3.5" />
                    </Button>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </ScrollArea>
      )}
    </Panel>
  );
}
