import { buildChart, findAngelSequences, type BirthInput, type NumerologyChart } from "@/lib/numerology";
import { chartToRetrievalContext } from "./prompts/templates";

export interface AiContextBundle {
  chart: NumerologyChart;
  ragBlock: string;
  angelFromName?: ReturnType<typeof findAngelSequences>;
}

export function buildAiContextBundle(input: BirthInput, displayName: string): AiContextBundle {
  const chart = buildChart(input);
  const ragBlock = chartToRetrievalContext(chart, displayName);
  const angelFromName = findAngelSequences(input.birthName.replace(/\s/g, ""));
  return { chart, ragBlock, angelFromName };
}
