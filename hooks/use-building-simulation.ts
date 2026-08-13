"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  acknowledgeAlert as acknowledgeAlertImpl,
  applyScenario,
  applyZone,
  createInitialState,
  serviceComponent as serviceComponentImpl,
  stepBuilding,
} from "@/lib/simulation/engine";
import type { BuildingState, MaintenanceComponent, ScenarioId, ZoneType } from "@/lib/simulation/types";

// Ticks run every second at 1x — each tick still accounts for one simulated
// second of energy/maintenance — so readings advance in small, continuous
// steps instead of jumping every three seconds.
const BASE_INTERVAL_MS = 1000;

export type SimSpeed = 0 | 1 | 2 | 4;

function randomSeed() {
  return Math.floor(Math.random() * 1_000_000);
}

export function useBuildingSimulation(initialZone: ZoneType = "office") {
  const [seed, setSeed] = useState(randomSeed);
  const [state, setState] = useState<BuildingState>(() => createInitialState(initialZone, seed, Date.now()));
  const [speed, setSpeed] = useState<SimSpeed>(1);

  // The interval only needs to restart when `speed` changes — the seed is
  // mirrored into a ref (written from an effect, never read during render)
  // so a reset() can rotate it without tearing the interval down.
  const seedRef = useRef(seed);
  useEffect(() => {
    seedRef.current = seed;
  }, [seed]);

  useEffect(() => {
    if (speed === 0) return;
    const interval = window.setInterval(() => {
      setState((prev) => stepBuilding(prev, { seed: seedRef.current, now: Date.now() }));
    }, BASE_INTERVAL_MS / speed);
    return () => window.clearInterval(interval);
  }, [speed]);

  const setZone = useCallback((zoneId: ZoneType) => {
    setState((prev) => applyZone(prev, zoneId, Date.now()));
  }, []);

  const setScenario = useCallback((scenario: ScenarioId) => {
    setState((prev) => applyScenario(prev, scenario));
  }, []);

  const acknowledgeAlert = useCallback((id: string) => {
    setState((prev) => acknowledgeAlertImpl(prev, id));
  }, []);

  const serviceComponent = useCallback((id: MaintenanceComponent["id"]) => {
    setState((prev) => serviceComponentImpl(prev, id));
  }, []);

  const reset = useCallback(() => {
    const nextSeed = randomSeed();
    setSeed(nextSeed);
    setState((prev) => createInitialState(prev.zoneId, nextSeed, Date.now()));
  }, []);

  return {
    state,
    speed,
    setSpeed,
    setZone,
    setScenario,
    acknowledgeAlert,
    serviceComponent,
    reset,
  };
}
