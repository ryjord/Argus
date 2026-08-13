/**
 * Deterministic mulberry32 PRNG. The original console app gave every
 * simulated sensor its own independent `Random`, so a "reading" was really
 * three unrelated random walks — a temperature spike and a humidity drop
 * had no relationship to each other even though, physically, they should.
 * Here every sensor draws from one shared, seedable stream so the building
 * behaves like one coherent environment instead of three unrelated dice.
 */
export function createRng(seed: number) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type Rng = ReturnType<typeof createRng>;

/** Uniform in [min, max]. */
export function uniform(rng: Rng, min: number, max: number) {
  return min + rng() * (max - min);
}

/** Random sign-balanced step, useful for a bounded random walk. */
export function jitter(rng: Rng, magnitude: number) {
  return (rng() - 0.5) * magnitude;
}
