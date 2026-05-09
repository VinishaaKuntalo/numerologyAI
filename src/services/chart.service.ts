import { cacheGet, cacheSet } from "@/lib/redis";
import { buildChart, type BirthInput, type NumerologyChart } from "@/lib/numerology";

const CACHE_TTL = 60 * 15;

export async function computeOrLoadChart(
  input: BirthInput,
  fingerprint: { displayName: string; birthDateIso: string }
): Promise<{ chart: NumerologyChart; cached: boolean }> {
  const key = chartCacheKey(input, fingerprint);
  const cached = await cacheGet<NumerologyChart>(key);
  if (cached) return { chart: cached, cached: true };

  const chart = buildChart(input);
  await cacheSet(key, chart, CACHE_TTL);
  return { chart, cached: false };
}

function chartCacheKey(input: BirthInput, fingerprint: { displayName: string; birthDateIso: string }) {
  return [
    "chart:v1",
    input.system,
    fingerprint.displayName.toLowerCase().replace(/\s+/g, "_"),
    fingerprint.birthDateIso,
    input.birthName.toLowerCase().replace(/\s+/g, ""),
  ].join(":");
}
