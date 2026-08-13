# Argus

A building-management console: environment, HVAC, occupancy, compliance and predictive
maintenance on a live instrument dashboard — built with Next.js 16 (App Router), React 19,
TypeScript, Tailwind CSS v4 and shadcn/radix UI primitives. Named for Argus Panoptes, the
hundred-eyed watcher of Greek myth — never all asleep at once.

This is a rebuild of an earlier console-only demo, [BuildingEnvironmentMonitor](https://github.com/ryjord/BuildingEnvironmentMonitor)
(archived) — same idea, real UI, and a simulation engine cleaned up along the way.

## Read this first

**There is no hardware.** Every reading comes from a small deterministic simulation engine
(`lib/simulation/`) running in the browser — a shared random source drives temperature, humidity,
light, occupancy and HVAC response so the building behaves as one coherent environment rather than
several unrelated random walks. There are no sensors, no GPIO, nothing hardware-backed. Compliance
and energy figures are illustrative arithmetic over that simulated data, not calibrated against real
tariffs, carbon factors, or the actual text of any regulation.

## What it does

- **Live instrument dashboard** — temperature, humidity, light and occupancy readouts with
  trend sparklines, updated once a second
- **Zone switching** — Main Office, Server Room and Warehouse each carry their own target
  temperature, humidity band and HVAC load profile
- **HVAC control** — heating, cooling and ventilation respond deterministically to temperature
  error and occupancy, with fan speed and instantaneous draw
- **Energy & sustainability** — running kWh, a £ cost estimate, a carbon estimate and an
  efficiency score derived from how close the building is running to its targets
- **Compliance panel** — checks against UK workplace thermal/humidity/energy guidance,
  zone-aware, shown as pass/warning/violation
- **Predictive maintenance** — component run-hours actually accrue against HVAC usage and raise
  a real alert once a component is due, with a service action to reset it
- **Alert log** — severity-graded, active/resolved lifecycle, acknowledgeable
- **Strip-chart recorder** — scrolling history per metric with a crosshair tooltip
- **Scenario injection** — trigger a heatwave, a cold snap, full occupancy or a sensor fault to
  see the system respond
- **CSV export** of the current session's history

## Running it

Requires Node 20+.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Script                            | Description                                |
| --------------------------------- | ------------------------------------------ |
| `npm run dev`                     | Start the local dev server                 |
| `npm run build`                   | Production build                           |
| `npm run start`                   | Serve the production build                 |
| `npm run lint` / `lint:fix`       | Lint (and autofix) with ESLint             |
| `npm run format` / `format:check` | Format (or check formatting) with Prettier |

## Structure

```
app/                Route entry (single page)
components/dashboard/  Panels, stat tiles, header/controls, strip chart, alert log
components/ui/      shadcn primitives
hooks/              useBuildingSimulation — the client-side tick loop
lib/simulation/     The engine: types, RNG, zones, step function, CSV export
```

## Commits

Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/) — enforced
by a Husky `commit-msg` hook via commitlint.

## License

MIT — see [LICENSE](LICENSE).
