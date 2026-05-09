import { NextResponse } from "next/server";
import { parseBirthDate } from "@/lib/dates";
import { buildAiContextBundle } from "@/lib/ai/context-builder";
import { isAiConfigured, streamNumerologistReply } from "@/lib/ai/orchestrator";
import { prisma } from "@/lib/prisma";
import { chatRequestSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const body = chatRequestSchema.parse(json);

    if (!isAiConfigured()) {
      return NextResponse.json({ error: "OPENAI_API_KEY is not configured" }, { status: 503 });
    }

    const birthDate = parseBirthDate(body.birthDate);
    const bundle = buildAiContextBundle(
      { birthDate, birthName: body.birthName, system: body.system },
      body.displayName
    );

    let sessionId = body.sessionId;
    let memorySummary: string | null = null;

    if (!sessionId) {
      const session = await prisma.chatSession.create({
        data: {
          profileId: body.profileId,
          title: `Session ${body.displayName}`,
        },
      });
      sessionId = session.id;
    } else {
      const existing = await prisma.chatSession.findUnique({ where: { id: sessionId } });
      memorySummary = existing?.summaryCtx ?? null;
    }

    const prior = await prisma.chatMessage.findMany({
      where: { sessionId: sessionId! },
      orderBy: { createdAt: "asc" },
      take: 40,
    });

    const history = prior.map((m) => ({
      role: m.role as "user" | "assistant" | "system",
      content: m.content,
    }));

    await prisma.chatMessage.create({
      data: { sessionId: sessionId!, role: "user", content: body.message },
    });

    const stream = await streamNumerologistReply({
      ragBlock: bundle.ragBlock,
      userMessage: body.message,
      history,
      memorySummary,
    });

    let assistantBuffer = "";
    const transform = new TransformStream({
      transform(chunk, controller) {
        assistantBuffer += new TextDecoder().decode(chunk);
        controller.enqueue(chunk);
      },
      async flush() {
        await prisma.chatMessage.create({
          data: { sessionId: sessionId!, role: "assistant", content: assistantBuffer },
        });
      },
    });

    const headers = new Headers({
      "Content-Type": "text/plain; charset=utf-8",
      "X-Session-Id": sessionId!,
      "X-Chart-Context": "inline",
    });

    return new Response(stream.pipeThrough(transform), { headers });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Chat failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
