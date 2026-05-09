import { reduceNumber } from "./reduce";
import type { ReducedNumber } from "./types";

export function computePinnacles(month: number, day: number, year: number): {
  p1: ReducedNumber;
  p2: ReducedNumber;
  p3: ReducedNumber;
  p4: ReducedNumber;
} {
  const m = reduceNumber(month, { preserveMaster: true }).value;
  const d = reduceNumber(day, { preserveMaster: true }).value;
  const y = reduceNumber(year, { preserveMaster: true }).value;

  const p1 = reduceNumber(m + d, { preserveMaster: true });
  const p2 = reduceNumber(d + y, { preserveMaster: true });
  const p3 = reduceNumber(p1.value + p2.value, { preserveMaster: true });
  const p4 = reduceNumber(m + y, { preserveMaster: true });

  return { p1, p2, p3, p4 };
}

export function computeChallenges(month: number, day: number, year: number) {
  const m = reduceNumber(month, { preserveMaster: true }).value;
  const d = reduceNumber(day, { preserveMaster: true }).value;
  const y = reduceNumber(year, { preserveMaster: true }).value;

  const c1 = Math.abs(m - d);
  const c2 = Math.abs(d - y);
  const c3 = Math.abs(c1 - c2);
  const c4 = Math.abs(m - y);

  return { c1, c2, c3, c4 };
}
