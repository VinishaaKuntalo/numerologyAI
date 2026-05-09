import { chaldeanStringTotal } from "./chaldean";
import { personalDay, personalMonth, personalYear } from "./cycles";
import { partitionNameForSoulAndPersonality, pythagoreanStringTotal } from "./pythagorean";
import { computeChallenges, computePinnacles } from "./pinnacles";
import { collectMasterNumbersFromSteps, reduceNumber } from "./reduce";
import type { BirthInput, NumerologyChart, NumerologySystem } from "./types";

function nameTotal(name: string, system: NumerologySystem): number {
  return system === "chaldean" ? chaldeanStringTotal(name) : pythagoreanStringTotal(name);
}

export function buildChart(input: BirthInput): NumerologyChart {
  const { birthDate, birthName, system } = input;
  const month = birthDate.getUTCMonth() + 1;
  const day = birthDate.getUTCDate();
  const year = birthDate.getUTCFullYear();

  const monthR = reduceNumber(month, { preserveMaster: true });
  const dayR = reduceNumber(day, { preserveMaster: true });
  const yearR = reduceNumber(year, { preserveMaster: true });

  const lifePath = reduceNumber(monthR.value + dayR.value + yearR.value, {
    preserveMaster: true,
  });

  const destiny = reduceNumber(nameTotal(birthName, system), { preserveMaster: true });

  const { vowels, consonants } = partitionNameForSoulAndPersonality(birthName);
  const soulUrge = reduceNumber(
    system === "chaldean" ? chaldeanStringTotal(vowels) : pythagoreanStringTotal(vowels),
    { preserveMaster: true }
  );
  const personality = reduceNumber(
    system === "chaldean" ? chaldeanStringTotal(consonants) : pythagoreanStringTotal(consonants),
    { preserveMaster: true }
  );

  const birthday = reduceNumber(day, { preserveMaster: true });
  const maturity = reduceNumber(lifePath.value + destiny.value, { preserveMaster: true });

  const pinnacles = computePinnacles(month, day, year);
  const challenges = computeChallenges(month, day, year);

  const now = new Date();
  const ref = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const py = personalYear(month, day, ref);
  const pm = personalMonth(py.value, now.getUTCMonth() + 1);
  const pd = personalDay(pm.value, now.getUTCDate());

  const masterNumbersPresent = collectMasterNumbersFromSteps([
    ...lifePath.steps,
    ...destiny.steps,
    ...soulUrge.steps,
    ...personality.steps,
    ...maturity.steps,
    ...py.steps,
  ]);

  const karmicDebts = [
    ...new Set([
      ...lifePath.karmicDebts,
      ...destiny.karmicDebts,
      ...soulUrge.karmicDebts,
      ...personality.karmicDebts,
      ...maturity.karmicDebts,
      ...pinnacles.p1.karmicDebts,
      ...pinnacles.p2.karmicDebts,
      ...pinnacles.p3.karmicDebts,
      ...pinnacles.p4.karmicDebts,
    ]),
  ].sort((a, b) => a - b);

  return {
    system,
    birthDate: birthDate.toISOString().slice(0, 10),
    birthNameRaw: birthName,
    lifePath,
    destiny,
    soulUrge,
    personality,
    birthday,
    maturity,
    pinnacles,
    challenges,
    personalYear: py,
    personalMonth: pm,
    personalDay: pd,
    masterNumbersPresent,
    karmicDebts,
    audit: {
      monthReduced: monthR,
      dayReduced: dayR,
      yearReduced: yearR,
    },
  };
}
