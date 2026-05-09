import type { NumerologyChart } from "@/lib/numerology";

export function chartToRetrievalContext(chart: NumerologyChart, displayName: string): string {
  return `
SUBJECT: ${displayName}
SYSTEM: ${chart.system}
BIRTH DATE: ${chart.birthDate}
BIRTH NAME (as provided): ${chart.birthNameRaw}

CORE INTEGERS:
- Life Path: ${chart.lifePath.value} (master: ${chart.lifePath.isMaster}) — steps ${chart.lifePath.steps.join(" → ")}
- Destiny (Expression): ${chart.destiny.value} (master: ${chart.destiny.isMaster})
- Soul Urge (Heart): ${chart.soulUrge.value} (master: ${chart.soulUrge.isMaster})
- Personality: ${chart.personality.value} (master: ${chart.personality.isMaster})
- Birthday: ${chart.birthday.value}
- Maturity: ${chart.maturity.value} (master: ${chart.maturity.isMaster})

CURRENT CYCLES (reference date local to generation):
- Personal Year: ${chart.personalYear.value}
- Personal Month: ${chart.personalMonth.value}
- Personal Day: ${chart.personalDay.value}

PINNACLES:
- P1 ${chart.pinnacles.p1.value} | P2 ${chart.pinnacles.p2.value} | P3 ${chart.pinnacles.p3.value} | P4 ${chart.pinnacles.p4.value}

CHALLENGES:
- C1 ${chart.challenges.c1} | C2 ${chart.challenges.c2} | C3 ${chart.challenges.c3} | C4 ${chart.challenges.c4}

MASTER NUMBERS PRESENT IN TRAJECTORY: ${chart.masterNumbersPresent.join(", ") || "none"}
KARMIC DEBTS DETECTED: ${chart.karmicDebts.join(", ") || "none"}

AUDIT (for reasoning transparency):
- Month reduced: ${chart.audit.monthReduced.value} | Day reduced: ${chart.audit.dayReduced.value} | Year reduced: ${chart.audit.yearReduced.value}
`.trim();
}

export function chatUserWrapper(userMessage: string, contextBlock: string): string {
  return `CONTEXT (structured chart — treat as source of truth):
${contextBlock}

USER MESSAGE:
${userMessage}`;
}
