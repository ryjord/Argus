"use client";

import { Droplets, SunMedium, Thermometer, Users } from "lucide-react";
import { useBuildingSimulation } from "@/hooks/use-building-simulation";
import { buildingHistoryToCsv, downloadCsv } from "@/lib/simulation/export";
import { DashboardHeader } from "./header";
import { StatTile } from "./stat-tile";
import { HvacPanel } from "./hvac-panel";
import { EnergyPanel } from "./energy-panel";
import { CompliancePanel } from "./compliance-panel";
import { MaintenancePanel } from "./maintenance-panel";
import { AlertLog } from "./alert-log";
import { StripChart } from "./strip-chart";
import { Footer } from "./footer";

export function Dashboard() {
  const {
    state,
    speed,
    setSpeed,
    setZone,
    setScenario,
    acknowledgeAlert,
    serviceComponent,
    reset,
  } = useBuildingSimulation();

  const tail = (key: "temperature" | "humidity" | "light") =>
    state.history.slice(-30).map((p) => p[key]);

  return (
    <div className="flex min-h-full flex-col">
      <DashboardHeader
        zoneId={state.zoneId}
        onZoneChange={setZone}
        scenario={state.scenario}
        onScenarioChange={setScenario}
        signal={state.readings.signal}
        speed={speed}
        onSpeedChange={setSpeed}
        onExport={() =>
          downloadCsv(
            `argus-${state.zoneId}-${state.tick}.csv`,
            buildingHistoryToCsv(state),
          )
        }
        onReset={reset}
      />

      <main className="mx-auto w-full max-w-[1400px] flex-1 space-y-4 px-4 py-5 sm:px-6">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatTile
            label="Temperature"
            value={state.readings.temperature.toFixed(1)}
            unit="°C"
            status={state.readings.temperatureStatus}
            icon={<Thermometer className="size-3.5" />}
            color="var(--metric-temperature)"
            history={tail("temperature")}
            stale={state.readings.temperatureStale}
          />
          <StatTile
            label="Humidity"
            value={state.readings.humidity.toFixed(1)}
            unit="%RH"
            status={state.readings.humidityStatus}
            icon={<Droplets className="size-3.5" />}
            color="var(--metric-humidity)"
            history={tail("humidity")}
            stale={state.readings.humidityStale}
          />
          <StatTile
            label="Light"
            value={(state.readings.light * 100).toFixed(0)}
            unit="%"
            status={state.readings.lightCategory}
            icon={<SunMedium className="size-3.5" />}
            color="var(--metric-light)"
            history={tail("light")}
          />
          <StatTile
            label="Occupancy"
            value={String(state.occupancy)}
            unit="people"
            status={state.occupancy > 0 ? "Zone occupied" : "Unoccupied"}
            icon={<Users className="size-3.5" />}
            color="var(--metric-occupancy)"
            history={state.history.slice(-30).map((p) => p.occupancy)}
          />
        </div>

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <StripChart history={state.history} />
          </div>
          <AlertLog alerts={state.alerts} onAcknowledge={acknowledgeAlert} />
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
          <HvacPanel hvac={state.hvac} />
          <EnergyPanel energy={state.energy} />
          <CompliancePanel checks={state.compliance} />
          <MaintenancePanel components={state.maintenance} onService={serviceComponent} />
        </div>
      </main>

      <Footer
        totalReadings={state.totalReadings}
        totalAlerts={state.totalAlerts}
        startedAt={state.startedAt}
      />
    </div>
  );
}
