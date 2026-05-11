import { NextResponse } from "next/server";
import { renderToStream } from "@react-pdf/renderer";
import { createElement } from "react";
import { z } from "zod";
import { ReportDocument } from "@/lib/reports/pdf-document";
import { parseBirthDate } from "@/lib/dates";
import { buildChart } from "@/lib/numerology";
import { enqueueReportJob, getReportQueue } from "@/lib/queue";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";

export const runtime = "nodejs";
export const maxDuration = 60;

const schema = z.object({
  displayName: z.string().min(1),
  birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  birthName: z.string().min(2),
  system: z.enum(["pythagorean", "chaldean"]).default("pythagorean"),
  mode: z.enum(["sync", "queue"]).default("sync"),
});

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const body = schema.parse(json);
    const birthDate = parseBirthDate(body.birthDate);
    const chart = buildChart({
      birthDate,
      birthName: body.birthName,
      system: body.system,
    });

    if (body.mode === "queue" && (await getReportQueue())) {
      const job = await prisma.reportJob.create({
        data: {
          status: "queued",
          payload: {
            displayName: body.displayName,
            chart,
          } as unknown as Prisma.InputJsonValue,
        },
      });
      await enqueueReportJob("render-report", { jobId: job.id });
      return NextResponse.json({ jobId: job.id, status: "queued" });
    }

    const stream = await renderToStream(
      createElement(ReportDocument, {
        displayName: body.displayName,
        chart,
      }) as Parameters<typeof renderToStream>[0]
    );

    return new Response(stream as unknown as ReadableStream, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="destiny-${body.displayName.replace(/\s+/g, "-")}.pdf"`,
      },
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Report failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
