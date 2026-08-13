export type ZoneType = "office" | "server-room" | "warehouse";

export interface BuildingZone {
  id: ZoneType;
  name: string;
  targetTemperature: number;
  targetHumidity: [number, number];
  /** How much this zone's HVAC load costs relative to a baseline office. */
  loadFactor: number;
}

export type LightCategory = "Dark" | "Dim" | "Normal" | "Bright";
export type TemperatureStatus = "Freezing" | "Chilly" | "Comfortable" | "Warm" | "Hot";
export type HumidityStatus = "Dry" | "Comfortable" | "Humid" | "Very Humid";
export type EnvironmentSignal = "nominal" | "caution" | "alert" | "night";

export interface SensorReadings {
  temperature: number;
  humidity: number;
  light: number; // 0..1
  temperatureStatus: TemperatureStatus;
  humidityStatus: HumidityStatus;
  lightCategory: LightCategory;
  signal: EnvironmentSignal;
  /** A reading marked stale means this tick's sensor read failed (transient fault). */
  temperatureStale: boolean;
  humidityStale: boolean;
}

export interface HVACStatus {
  heating: boolean;
  cooling: boolean;
  ventilating: boolean;
  fanSpeedPct: number;
  powerKw: number;
}

export interface EnergyMetrics {
  cumulativeKwh: number;
  costGbp: number;
  carbonKg: number;
  efficiencyScore: number;
}

export type AlertLevel = "info" | "warning" | "critical";
export type AlertSource = "environment" | "compliance" | "maintenance" | "hvac";

export interface Alert {
  id: string;
  message: string;
  detail?: string;
  level: AlertLevel;
  source: AlertSource;
  triggeredAt: number;
  resolvedAt: number | null;
  active: boolean;
}

export type ComplianceLevel = "compliant" | "warning" | "violation";

export interface ComplianceCheck {
  id: string;
  regulation: string;
  requirement: string;
  level: ComplianceLevel;
}

export type MaintenanceComponentId = "hvac-compressor" | "air-handler" | "chiller" | "boiler";

export interface MaintenanceComponent {
  id: MaintenanceComponentId;
  label: string;
  hours: number;
  serviceIntervalHours: number;
}

export type ScenarioId = "normal" | "heatwave" | "cold-snap" | "full-occupancy" | "sensor-fault";

export interface HistoryPoint {
  tick: number;
  timestamp: number;
  temperature: number;
  humidity: number;
  light: number;
  occupancy: number;
  powerKw: number;
}

export interface BuildingState {
  tick: number;
  timestamp: number;
  zoneId: ZoneType;
  scenario: ScenarioId;
  scenarioTicksRemaining: number;
  readings: SensorReadings;
  hvac: HVACStatus;
  occupancy: number;
  energy: EnergyMetrics;
  compliance: ComplianceCheck[];
  maintenance: MaintenanceComponent[];
  alerts: Alert[];
  history: HistoryPoint[];
  totalReadings: number;
  totalAlerts: number;
  startedAt: number;
}
