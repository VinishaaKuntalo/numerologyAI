import { NextResponse } from "next/server";
import { generateStructuredInsight } from "@/lib/ai/orchestrator";
import { parseBirthDate } from "@/lib/dates";
import { buildAiContextBundle } from "@/lib/ai/context-builder";
import { buildChart, nextPersonalYearTransitions } from "@/lib/numerology";
import { forecastRequestSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const body = forecastRequestSchema.parse(json);
    const birthDate = parseBirthDate(body.birthDate);
    const chart = buildChart({
      birthDate,
      birthName: body.birthName,
      system: body.system,
    });
    const bundle = buildAiContextBundle(
      { birthDate, birthName: body.birthName, system: body.system },
      body.displayName
    );

    const now = new Date();
    const month = birthDate.getUTCMonth() + 1;
    const day = birthDate.getUTCDate();

    const timeline = nextPersonalYearTransitions(month, day, now, 3);

    let aiWeekly: string | null = null;
    let aiDaily: string | null = null;
    try {
      if (body.aiMode === "off") {
        /* no OpenAI */
      } else if (body.aiMode === "weekly_only") {
        aiWeekly = await generateStructuredInsight({ ragBlock: bundle.ragBlock, focus: "weekly" });
      } else {
        [aiWeekly, aiDaily] = await Promise.all([
          generateStructuredInsight({ ragBlock: bundle.ragBlock, focus: "weekly" }),
          generateStructuredInsight({ ragBlock: bundle.ragBlock, focus: "daily" }),
        ]);
      }
    } catch {
      aiWeekly = null;
      aiDaily = null;
    }

    return NextResponse.json({
      chart,
      timeline,
      ai: { weekly: aiWeekly, daily: aiDaily },
      windowDays: body.horizonDays,
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Forecast failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
