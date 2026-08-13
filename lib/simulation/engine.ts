import { createRng, jitter, uniform } from "./rng";
import { ZONES } from "./zones";
import type {
  Alert,
  AlertLevel,
  AlertSource,
  BuildingState,
  ComplianceCheck,
  EnergyMetrics,
  HVACStatus,
  HistoryPoint,
  HumidityStatus,
  LightCategory,
  MaintenanceComponent,
  ScenarioId,
  SensorReadings,
  TemperatureStatus,
  ZoneType,
} from "./types";

const TICK_HOURS = 1 / 3600; // each tick represents 1 simulated second
const TARIFF_GBP_PER_KWH = 0.28;
const CARBON_KG_PER_KWH = 0.207; // UK grid intensity, illustrative
const HISTORY_LIMIT = 240;
const ALERT_LOG_LIMIT = 60;

const MAINTENANCE_SEED: MaintenanceComponent[] = [
  { id: "hvac-compressor", label: "HVAC compressor", hours: 1180, serviceIntervalHours: 2000 },
  { id: "air-handler", label: "Air handler", hours: 860, serviceIntervalHours: 1800 },
  // Seeded already at its interval so the alert log has something real to
  // show within the first few ticks, instead of sitting empty until a
  // multi-hour simulated wear cycle finally crosses a threshold.
  { id: "chiller", label: "Chiller", hours: 2400, serviceIntervalHours: 2400 },
  { id: "boiler", label: "Boiler", hours: 640, serviceIntervalHours: 1600 },
];

let idCounter = 0;
function nextId(prefix: string) {
  idCounter += 1;
  return `${prefix}-${idCounter}-${Math.floor(Math.random() * 1e6)}`;
}

export function createInitialState(zoneId: ZoneType, seed: number, now: number): BuildingState {
  const zone = ZONES[zoneId];
  const readings: SensorReadings = {
    temperature: zone.targetTemperature,
    humidity: (zone.targetHumidity[0] + zone.targetHumidity[1]) / 2,
    light: 0.5,
    temperatureStatus: classifyTemperature(zone.targetTemperature),
    humidityStatus: classifyHumidity((zone.targetHumidity[0] + zone.targetHumidity[1]) / 2),
    lightCategory: classifyLight(0.5),
    signal: "nominal",
    temperatureStale: false,
    humidityStale: false,
  };

  return {
    tick: 0,
    timestamp: now,
    zoneId,
    scenario: "normal",
    scenarioTicksRemaining: 0,
    readings,
    hvac: { heating: false, cooling: false, ventilating: true, fanSpeedPct: 30, powerKw: 0.4 },
    occupancy: 0,
    energy: { cumulativeKwh: 0, costGbp: 0, carbonKg: 0, efficiencyScore: 92 },
    compliance: [],
    maintenance: MAINTENANCE_SEED.map((c) => ({ ...c })),
    alerts: [],
    history: [],
    totalReadings: 0,
    totalAlerts: 0,
    startedAt: now,
  };
}

interface StepOptions {
  seed: number;
  now: number;
}

export function stepBuilding(prev: BuildingState, { seed, now }: StepOptions): BuildingState {
  const rng = createRng(seed + prev.tick * 7919);
  const zone = ZONES[prev.zoneId];
  const tick = prev.tick + 1;
  const scenario = prev.scenario;
  const scenarioActive = prev.scenarioTicksRemaining > 0;

  const targetTemp = zone.targetTemperature + scenarioTempOffset(scenario, scenarioActive);
  const [humidLow, humidHigh] = zone.targetHumidity;

  // --- Sensors: correlated random walk toward the scenario-adjusted target ---
  // Small pulls and light jitter each tick — ticks arrive once a second, so
  // readings glide toward their target instead of jumping, the way a real
  // thermal mass responds rather than a dice roll.
  const prevTemp = prev.readings.temperature;
  const tempPull = (targetTemp - prevTemp) * 0.02;
  const temperature = clamp(prevTemp + tempPull + jitter(rng, 0.3), -5, 45);

  const prevHumidity = prev.readings.humidity;
  const humidityTarget = (humidLow + humidHigh) / 2;
  // Humidity drifts opposite temperature a little (warmer air, relatively drier) plus its own walk.
  const humidityPull = (humidityTarget - prevHumidity) * 0.017 - (temperature - prevTemp) * 0.6;
  const humidity = clamp(prevHumidity + humidityPull + jitter(rng, 1), 10, 95);

  // Light follows a day cycle (sine over the clock) with sensor noise.
  const hourOfDay = new Date(now).getHours() + new Date(now).getMinutes() / 60;
  const dayCurve = Math.sin(((hourOfDay - 6) / 24) * Math.PI * 2) * 0.5 + 0.5;
  const light = clamp(dayCurve * 0.85 + jitter(rng, 0.04), 0, 1);

  const temperatureStale = scenario === "sensor-fault" && scenarioActive && rng() < 0.4;
  const humidityStale = scenario === "sensor-fault" && scenarioActive && rng() < 0.25;

  const readings: SensorReadings = {
    temperature: round1(temperatureStale ? prevTemp : temperature),
    humidity: round1(humidityStale ? prevHumidity : humidity),
    light: round2(light),
    temperatureStatus: classifyTemperature(temperature),
    humidityStatus: classifyHumidity(humidity),
    lightCategory: classifyLight(light),
    signal: "nominal",
    temperatureStale,
    humidityStale,
  };

  // --- Occupancy: office-hours curve + scenario override, eased rather than re-rolled ---
  const baseOccupancy = occupancyForHour(hourOfDay, zone.id);
  const occupancyTarget =
    scenario === "full-occupancy" && scenarioActive
      ? baseOccupancy * 2.4 + uniform(rng, 0, 4)
      : baseOccupancy;
  const occupancy = Math.max(
    0,
    Math.round(prev.occupancy + (occupancyTarget - prev.occupancy) * 0.15 + jitter(rng, 0.6)),
  );

  // --- HVAC: deterministic response to temperature error + occupancy, not coin flips ---
  const tempError = temperature - targetTemp;
  const heating = tempError < -0.6;
  const cooling = tempError > 0.6;
  const ventilating = occupancy > 0 || Math.abs(tempError) > 0.3;
  const occupancyLoad = Math.min(1, occupancy / 20);
  const fanSpeedPct = Math.round(
    clamp(25 + occupancyLoad * 40 + Math.abs(tempError) * 12, 15, 100),
  );
  const powerKw = round2(
    (heating || cooling ? 1.6 + Math.abs(tempError) * 0.35 : 0.3) *
      zone.loadFactor *
      (0.5 + fanSpeedPct / 140),
  );
  const hvac: HVACStatus = { heating, cooling, ventilating, fanSpeedPct, powerKw };

  // --- Energy accounting ---
  const cumulativeKwh = prev.energy.cumulativeKwh + powerKw * TICK_HOURS;
  const efficiencyScore = clamp(
    100 - Math.abs(tempError) * 6 - Math.max(0, humidity - humidHigh) * 0.8 - fanSpeedPct * 0.05,
    35,
    99,
  );
  const energy: EnergyMetrics = {
    cumulativeKwh: round2(cumulativeKwh),
    costGbp: round2(cumulativeKwh * TARIFF_GBP_PER_KWH),
    carbonKg: round2(cumulativeKwh * CARBON_KG_PER_KWH),
    efficiencyScore: round1(efficiencyScore),
  };

  // --- Predictive maintenance: component hours now actually accrue and matter ---
  const maintenance = prev.maintenance.map((component) => {
    const running =
      (component.id === "boiler" && heating) ||
      (component.id === "chiller" && cooling) ||
      (component.id === "hvac-compressor" && (heating || cooling)) ||
      (component.id === "air-handler" && ventilating);
    return running ? { ...component, hours: round1(component.hours + TICK_HOURS * 60) } : component;
  });

  const compliance = checkCompliance(readings, hvac, humidLow, humidHigh);

  const signal = deriveSignal(readings, compliance, light);
  readings.signal = signal;

  const { alerts, newCount } = updateAlerts({
    prevAlerts: prev.alerts,
    readings,
    hvac,
    compliance,
    maintenance,
    tempError,
    now,
  });

  const historyPoint: HistoryPoint = {
    tick,
    timestamp: now,
    temperature: readings.temperature,
    humidity: readings.humidity,
    light: readings.light,
    occupancy,
    powerKw,
  };
  const history = [...prev.history, historyPoint].slice(-HISTORY_LIMIT);

  return {
    ...prev,
    tick,
    timestamp: now,
    scenario,
    scenarioTicksRemaining: Math.max(0, prev.scenarioTicksRemaining - 1),
    readings,
    hvac,
    occupancy,
    energy,
    compliance,
    maintenance,
    alerts,
    history,
    totalReadings: prev.totalReadings + 1,
    totalAlerts: prev.totalAlerts + newCount,
  };
}

export function applyScenario(state: BuildingState, scenario: ScenarioId): BuildingState {
  const duration = scenario === "normal" ? 0 : scenario === "sensor-fault" ? 12 : 40;
  return { ...state, scenario, scenarioTicksRemaining: duration };
}

export function applyZone(state: BuildingState, zoneId: ZoneType, now: number): BuildingState {
  return createInitialState(zoneId, Math.floor(now), now);
}

export function acknowledgeAlert(state: BuildingState, id: string): BuildingState {
  return {
    ...state,
    alerts: state.alerts.map((a) =>
      a.id === id ? { ...a, active: false, resolvedAt: a.resolvedAt ?? Date.now() } : a,
    ),
  };
}

export function serviceComponent(
  state: BuildingState,
  id: MaintenanceComponent["id"],
): BuildingState {
  return {
    ...state,
    maintenance: state.maintenance.map((c) => (c.id === id ? { ...c, hours: 0 } : c)),
  };
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function scenarioTempOffset(scenario: ScenarioId, active: boolean) {
  if (!active) return 0;
  if (scenario === "heatwave") return 11;
  if (scenario === "cold-snap") return -12;
  return 0;
}

function occupancyForHour(hour: number, zone: ZoneType) {
  if (zone === "server-room") return hour >= 8 && hour <= 18 ? 2 : 0.3;
  if (zone === "warehouse") return hour >= 6 && hour <= 22 ? 6 : 0.5;
  if (hour >= 9 && hour <= 17) return 16;
  if (hour >= 7 && hour < 9) return 5;
  if (hour > 17 && hour <= 20) return 3;
  return 0.5;
}

function classifyTemperature(t: number): TemperatureStatus {
  if (t < 10) return "Freezing";
  if (t < 18) return "Chilly";
  if (t < 24) return "Comfortable";
  if (t < 30) return "Warm";
  return "Hot";
}

function classifyHumidity(h: number): HumidityStatus {
  if (h < 30) return "Dry";
  if (h < 50) return "Comfortable";
  if (h < 70) return "Humid";
  return "Very Humid";
}

function classifyLight(l: number): LightCategory {
  if (l < 0.2) return "Dark";
  if (l < 0.4) return "Dim";
  if (l < 0.7) return "Normal";
  return "Bright";
}

function deriveSignal(
  readings: SensorReadings,
  compliance: ComplianceCheck[],
  light: number,
): SensorReadings["signal"] {
  const violation = compliance.some((c) => c.level === "violation");
  const warning = compliance.some((c) => c.level === "warning");
  if (violation) return "alert";
  if (warning) return "caution";
  if (light < 0.15) return "night";
  return "nominal";
}

function checkCompliance(
  readings: SensorReadings,
  hvac: HVACStatus,
  humidLow: number,
  humidHigh: number,
): ComplianceCheck[] {
  const checks: ComplianceCheck[] = [];

  checks.push({
    id: "reg-min-temp",
    regulation: "Workplace (Health, Safety & Welfare) Regs 1992",
    requirement: "Minimum 16°C in occupied areas",
    level: readings.temperature < 16 ? "violation" : "compliant",
  });

  checks.push({
    id: "reg-cooling",
    regulation: "HSE thermal comfort guidance",
    requirement: "Active cooling expected above 30°C",
    level: readings.temperature > 30 && !hvac.cooling ? "warning" : "compliant",
  });

  checks.push({
    id: "reg-humidity",
    regulation: "CIBSE Guide A",
    requirement: `Relative humidity within ${humidLow}–${humidHigh}%`,
    level:
      readings.humidity > humidHigh + 10 || readings.humidity < humidLow - 10
        ? "violation"
        : readings.humidity > humidHigh || readings.humidity < humidLow
          ? "warning"
          : "compliant",
  });

  checks.push({
    id: "reg-energy",
    regulation: "Energy efficiency policy",
    requirement: "HVAC draw under 4.0 kW sustained",
    level: hvac.powerKw > 4 ? "warning" : "compliant",
  });

  return checks;
}

interface UpdateAlertsArgs {
  prevAlerts: Alert[];
  readings: SensorReadings;
  hvac: HVACStatus;
  compliance: ComplianceCheck[];
  maintenance: MaintenanceComponent[];
  tempError: number;
  now: number;
}

function updateAlerts({ prevAlerts, readings, compliance, maintenance, now }: UpdateAlertsArgs) {
  const active = new Set(prevAlerts.filter((a) => a.active).map((a) => a.source + ":" + a.message));
  const additions: Alert[] = [];

  function raise(source: AlertSource, level: AlertLevel, message: string, detail?: string) {
    const key = source + ":" + message;
    if (active.has(key)) return;
    additions.push({
      id: nextId("alert"),
      message,
      detail,
      level,
      source,
      triggeredAt: now,
      resolvedAt: null,
      active: true,
    });
  }

  if (readings.temperature > 35)
    raise("environment", "critical", "High temperature", `${readings.temperature}°C in zone`);
  else if (readings.temperature > 30) raise("environment", "warning", "Temperature rising");
  if (readings.temperature < 5) raise("environment", "critical", "Freezing temperature");

  if (readings.humidity > 85) raise("environment", "warning", "High humidity — condensation risk");
  if (readings.humidity < 20) raise("environment", "info", "Low humidity — dry air");

  for (const c of compliance) {
    if (c.level === "violation")
      raise("compliance", "critical", `${c.regulation} violated`, c.requirement);
    else if (c.level === "warning")
      raise("compliance", "warning", `${c.regulation} — watch`, c.requirement);
  }

  for (const m of maintenance) {
    if (m.hours >= m.serviceIntervalHours) {
      raise("maintenance", "warning", `${m.label} due for service`, `${m.hours}h on the clock`);
    }
  }

  // Auto-resolve alerts whose condition has cleared.
  const stillTrue = new Set(
    [
      readings.temperature > 30 ? "environment:Temperature rising" : null,
      readings.temperature > 35 ? "environment:High temperature" : null,
      readings.temperature < 5 ? "environment:Freezing temperature" : null,
      readings.humidity > 85 ? "environment:High humidity — condensation risk" : null,
      readings.humidity < 20 ? "environment:Low humidity — dry air" : null,
      ...compliance
        .filter((c) => c.level !== "compliant")
        .map(
          (c) => `compliance:${c.regulation} ${c.level === "violation" ? "violated" : "— watch"}`,
        ),
      ...maintenance
        .filter((m) => m.hours >= m.serviceIntervalHours)
        .map((m) => `maintenance:${m.label} due for service`),
    ].filter(Boolean),
  );

  const resolved = prevAlerts.map((a) =>
    a.active && !stillTrue.has(a.source + ":" + a.message)
      ? { ...a, active: false, resolvedAt: now }
      : a,
  );

  const merged = [...additions, ...resolved].slice(0, ALERT_LOG_LIMIT);
  return { alerts: merged, newCount: additions.length };
}

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}
function round1(v: number) {
  return Math.round(v * 10) / 10;
}
function round2(v: number) {
  return Math.round(v * 100) / 100;
}
