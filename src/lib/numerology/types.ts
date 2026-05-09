/**
 * Core numerology types shared across systems.
 */
export type NumerologySystem = "pythagorean" | "chaldean";

export interface BirthInput {
  birthDate: Date;
  /** Full name at birth (letters and spaces; non-letters stripped) */
  birthName: string;
  system: NumerologySystem;
}

export interface ReducedNumber {
  /** Final reduced value (masters preserved when allowed) */
  value: number;
  /** Intermediate totals along the reduction path */
  steps: number[];
  /** Karmic debt numbers encountered before final reduction */
  karmicDebts: KarmicDebtNumber[];
  /** True if value is a master number (11, 22, 33) */
  isMaster: boolean;
}

export type KarmicDebtNumber = 13 | 14 | 16 | 19;

export interface CyclePoint {
  date: string;
  personalYear: number;
  personalMonth: number;
  personalDay: number;
  /** 1–9 baseline energy emphasis */
  emphasis: string;
}

export interface PinnacleSet {
  p1: ReducedNumber;
  p2: ReducedNumber;
  p3: ReducedNumber;
  p4: ReducedNumber;
}

export interface ChallengeSet {
  c1: number;
  c2: number;
  c3: number;
  c4: number;
}

export interface NumerologyChart {
  system: NumerologySystem;
  birthDate: string;
  birthNameRaw: string;
  lifePath: ReducedNumber;
  destiny: ReducedNumber;
  soulUrge: ReducedNumber;
  personality: ReducedNumber;
  birthday: ReducedNumber;
  maturity: ReducedNumber;
  pinnacles: PinnacleSet;
  challenges: ChallengeSet;
  personalYear: ReducedNumber;
  personalMonth: ReducedNumber;
  personalDay: ReducedNumber;
  masterNumbersPresent: number[];
  karmicDebts: KarmicDebtNumber[];
  /** Month/day/year components used for transparency & audits */
  audit: {
    monthReduced: ReducedNumber;
    dayReduced: ReducedNumber;
    yearReduced: ReducedNumber;
  };
}

export type CompatibilityKind = "romantic" | "friendship" | "business";

export interface CompatibilityResult {
  kind: CompatibilityKind;
  score: number;
  /** Weighted blend of LP, destiny, soul — 0–100 */
  facets: {
    lifePath: number;
    destiny: number;
    soulUrge: number;
    personality: number;
  };
  narrativeHooks: string[];
}
