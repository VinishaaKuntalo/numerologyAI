import { NextResponse } from "next/server";
import { parseBirthDate } from "@/lib/dates";
import { computeCompatibility } from "@/lib/numerology";
import { compatibilityRequestSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const body = compatibilityRequestSchema.parse(json);

    const result = computeCompatibility(
      {
        birthDate: parseBirthDate(body.a.birthDate),
        birthName: body.a.birthName,
        system: body.system,
      },
      {
        birthDate: parseBirthDate(body.b.birthDate),
        birthName: body.b.birthName,
        system: body.system,
      },
      body.kind
    );

    return NextResponse.json({
      kind: body.kind,
      a: body.a.displayName,
      b: body.b.displayName,
      result,
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Compatibility failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
