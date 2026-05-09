import type { KarmicDebtNumber, ReducedNumber } from "./types";

const MASTERS = new Set([11, 22, 33]);
const KARMIC = new Set<KarmicDebtNumber>([13, 14, 16, 19]);

function sumDigits(n: number): number {
  const s = String(Math.abs(Math.trunc(n)));
  let t = 0;
  for (const ch of s) t += Number(ch);
  return t;
}

/**
 * Pythagorean reduction with master preservation and karmic debt audit trail.
 * Masters are preserved only at the *final* interpretation stage for core numbers.
 */
export function reduceNumber(
  value: number,
  options?: { preserveMaster?: boolean }
): ReducedNumber {
  const preserveMaster = options?.preserveMaster ?? true;
  const steps: number[] = [];
  const karmicDebts: KarmicDebtNumber[] = [];
  let n = Math.abs(Math.trunc(value));

  while (n > 9 && !(preserveMaster && MASTERS.has(n as 11 | 22 | 33))) {
    if (KARMIC.has(n as KarmicDebtNumber)) {
      karmicDebts.push(n as KarmicDebtNumber);
    }
    steps.push(n);
    n = sumDigits(n);
  }

  if (KARMIC.has(n as KarmicDebtNumber)) {
    karmicDebts.push(n as KarmicDebtNumber);
  }
  steps.push(n);

  const isMaster = MASTERS.has(n as 11 | 22 | 33);
  return { value: n, steps, karmicDebts: [...new Set(karmicDebts)], isMaster };
}

export function collectMasterNumbersFromSteps(steps: number[]): number[] {
  return [...new Set(steps.filter((s) => MASTERS.has(s as 11 | 22 | 33)) as number[])].sort(
    (a, b) => a - b
  );
}
