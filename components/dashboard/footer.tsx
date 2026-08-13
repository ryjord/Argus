function uptime(startedAt: number) {
  const mins = Math.floor((Date.now() - startedAt) / 60000);
  if (mins < 1) return "under a minute";
  if (mins < 60) return `${mins}m`;
  return `${Math.floor(mins / 60)}h ${mins % 60}m`;
}

export function Footer({
  totalReadings,
  totalAlerts,
  startedAt,
}: {
  totalReadings: number;
  totalAlerts: number;
  startedAt: number;
}) {
  return (
    <footer className="border-t border-border px-4 py-4 sm:px-6">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-2 text-[11px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <p></p>
        <p className="font-mono tabular-nums whitespace-nowrap">
          {totalReadings} readings &middot; {totalAlerts} alerts raised &middot; up{" "}
          {uptime(startedAt)}
        </p>
      </div>
    </footer>
  );
}
