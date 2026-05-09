import { reduceNumber } from "./reduce";
import type { ReducedNumber } from "./types";

export function personalYear(birthMonth: number, birthDay: number, forDate: Date): ReducedNumber {
  const y = forDate.getUTCFullYear();
  const raw = birthMonth + birthDay + y;
  return reduceNumber(raw, { preserveMaster: true });
}

export function personalMonth(personalYearValue: number, calendarMonth: number): ReducedNumber {
  return reduceNumber(personalYearValue + calendarMonth, { preserveMaster: true });
}

export function personalDay(personalMonthValue: number, calendarDay: number): ReducedNumber {
  return reduceNumber(personalMonthValue + calendarDay, { preserveMaster: true });
}

export interface ForecastSlice {
  label: string;
  from: string;
  to: string;
  personalYear: number;
  theme: string;
}

/** Approximate next transition windows based on birthday anniversaries. */
export function nextPersonalYearTransitions(
  birthMonth: number,
  birthDay: number,
  fromDate: Date,
  count: number
): ForecastSlice[] {
  const out: ForecastSlice[] = [];
  let y = fromDate.getUTCFullYear();
  let added = 0;
  while (added < count) {
    const boundary = new Date(Date.UTC(y, birthMonth - 1, birthDay));
    const start = boundary <= fromDate ? new Date(Date.UTC(y + 1, birthMonth - 1, birthDay)) : boundary;
    const py = personalYear(birthMonth, birthDay, start).value;
    const end = new Date(Date.UTC(start.getUTCFullYear() + 1, birthMonth - 1, birthDay - 1));
    out.push({
      label: `Personal Year ${py}`,
      from: start.toISOString().slice(0, 10),
      to: end.toISOString().slice(0, 10),
      personalYear: py,
      theme: personalYearThemes[py] ?? "Integration and lived experience.",
    });
    y = start.getUTCFullYear() + 1;
    added += 1;
  }
  return out;
}

const personalYearThemes: Record<number, string> = {
  1: "Beginnings, courage, invention, and defining a fresh vector.",
  2: "Partnership, patience, receptive detail work, and emotional nuance.",
  3: "Expression, visibility, creative rhythm, and social color.",
  4: "Structure, stamina, foundations, and disciplined craft.",
  5: "Change, mobility, experimentation, and accelerated learning.",
  6: "Responsibility, care, harmony at home, and relational maturity.",
  7: "Analysis, introspection, refinement, and sacred solitude.",
  8: "Power moves, material orchestration, karmic returns on effort.",
  9: "Completion, release, compassion, and wide-angle perspective.",
  11: "Intuition electrified — revelation, inspiration, and healing leadership.",
  22: "Master builder arc — large-scale manifestation with integrity.",
  33: "Compassion in motion — teaching, protection, and devoted service.",
};
