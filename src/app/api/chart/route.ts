import { NextResponse } from "next/server";
import { parseBirthDate } from "@/lib/dates";
import { chartRequestSchema } from "@/lib/validation";
import { computeOrLoadChart } from "@/services/chart.service";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const body = chartRequestSchema.parse(json);
    const birthDate = parseBirthDate(body.birthDate);
    const input = {
      birthDate,
      birthName: body.birthName,
      system: body.system,
    };

    const { chart, cached } = await computeOrLoadChart(input, {
      displayName: body.displayName,
      birthDateIso: body.birthDate,
    });

    let profileId: string | undefined;
    if (body.persist) {
      const { prisma } = await import("@/lib/prisma");
      const profile = await prisma.numerologyProfile.create({
        data: {
          userId: body.userId ?? null,
          displayName: body.displayName,
          birthDate,
          birthName: body.birthName,
          system: body.system,
          chartJson: chart as object,
        },
      });
      profileId = profile.id;
    }

    return NextResponse.json({ chart, meta: { cached, profileId } });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Invalid request";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
