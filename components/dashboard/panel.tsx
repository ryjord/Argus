import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PanelProps {
  label: string;
  id?: string;
  icon?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}

/**
 * The base "equipment panel" chrome shared by every dashboard section — a
 * nameplate header (mono, letter-spaced, like an ID tag screwed to a rack
 * panel) over a hairline-bordered surface.
 */
export function Panel({ label, id, icon, action, children, className }: PanelProps) {
  return (
    <section
      className={cn(
        "rounded-lg border border-border bg-card/60 backdrop-blur-[1px]",
        "shadow-[inset_0_1px_0_0_rgba(255,255,255,0.02)]",
        className,
      )}
    >
      <header className="flex items-center justify-between gap-2 border-b border-border px-3.5 py-2.5">
        <div className="flex items-center gap-2 min-w-0">
          {icon ? <span className="text-muted-foreground shrink-0">{icon}</span> : null}
          <h2 className="nameplate text-[11px] font-medium text-muted-foreground truncate">
            {label}
            {id ? <span className="ml-2 text-muted-foreground/50">{id}</span> : null}
          </h2>
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </header>
      <div className="p-3.5">{children}</div>
    </section>
  );
}
