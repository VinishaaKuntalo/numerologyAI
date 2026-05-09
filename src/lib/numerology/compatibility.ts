import { buildChart } from "./profile";
import type { BirthInput, CompatibilityKind, CompatibilityResult } from "./types";

function digitResonance(a: number, b: number): number {
  if (a === b) return 100;
  const diff = Math.abs(a - b);
  if (diff === 1 || diff === 8) return 78;
  if (diff === 2 || diff === 7) return 68;
  if (diff === 3 || diff === 6) return 62;
  if (diff === 4 || diff === 5) return 58;
  return 55;
}

const KIND_WEIGHT: Record<
  CompatibilityKind,
  { lifePath: number; destiny: number; soulUrge: number; personality: number }
> = {
  romantic: { lifePath: 0.35, destiny: 0.3, soulUrge: 0.25, personality: 0.1 },
  friendship: { lifePath: 0.25, destiny: 0.2, soulUrge: 0.35, personality: 0.2 },
  business: { lifePath: 0.2, destiny: 0.45, soulUrge: 0.15, personality: 0.2 },
};

export function computeCompatibility(
  a: BirthInput,
  b: BirthInput,
  kind: CompatibilityKind
): CompatibilityResult {
  const ca = buildChart(a);
  const cb = buildChart(b);
  const w = KIND_WEIGHT[kind];

  const facets = {
    lifePath: digitResonance(ca.lifePath.value, cb.lifePath.value),
    destiny: digitResonance(ca.destiny.value, cb.destiny.value),
    soulUrge: digitResonance(ca.soulUrge.value, cb.soulUrge.value),
    personality: digitResonance(ca.personality.value, cb.personality.value),
  };

  const score = Math.round(
    facets.lifePath * w.lifePath +
      facets.destiny * w.destiny +
      facets.soulUrge * w.soulUrge +
      facets.personality * w.personality
  );

  const narrativeHooks: string[] = [];
  if (ca.lifePath.value === cb.lifePath.value) {
    narrativeHooks.push("Mirrored life-path cadence — parallel lessons, colliding timelines.");
  }
  if (ca.destiny.value === cb.destiny.value) {
    narrativeHooks.push("Shared expression vector — similar public choreography.");
  }
  if (Math.abs(ca.soulUrge.value - cb.soulUrge.value) <= 1) {
    narrativeHooks.push("Close inner-vowel frequency — empathy can feel immediate.");
  }
  if (ca.karmicDebts.length && cb.karmicDebts.length) {
    narrativeHooks.push("Dual karmic undertow — commitments require radical honesty.");
  }

  return { kind, score, facets, narrativeHooks };
}
