import type { BuildingState } from "./types";

/**
 * Builds a CSV of the current tick history, mirroring the fields the
 * original console app appended to building_metrics.csv on disk — except
 * here the export happens on request, from state already in memory,
 * instead of an unbounded file write with no rotation.
 */
export function buildingHistoryToCsv(state: BuildingState): string {
  const header = "tick,timestamp,temperature_c,humidity_pct,light,occupancy,power_kw\n";
  const rows = state.history
    .map((p) =>
      [
        p.tick,
        new Date(p.timestamp).toISOString(),
        p.temperature,
        p.humidity,
        p.light,
        p.occupancy,
        p.powerKw,
      ].join(","),
    )
    .join("\n");
  return header + rows + "\n";
}

export function downloadCsv(filename: string, csv: string) {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
