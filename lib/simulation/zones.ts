import type { BuildingZone, ZoneType } from "./types";

export const ZONES: Record<ZoneType, BuildingZone> = {
  office: {
    id: "office",
    name: "Main Office — Floor 2",
    targetTemperature: 22,
    targetHumidity: [40, 60],
    loadFactor: 1,
  },
  "server-room": {
    id: "server-room",
    name: "Server Room — Comms",
    targetTemperature: 19,
    targetHumidity: [35, 55],
    loadFactor: 1.8,
  },
  warehouse: {
    id: "warehouse",
    name: "Warehouse — Bay 3",
    targetTemperature: 16,
    targetHumidity: [30, 70],
    loadFactor: 0.6,
  },
};

export const ZONE_LIST = Object.values(ZONES);
