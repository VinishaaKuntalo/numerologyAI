/**
 * BullMQ worker: report PDF rendering (extend with S3 upload, email, etc.)
 * Run: npx tsx scripts/worker.ts  (requires REDIS_URL + DATABASE_URL)
 */
import "dotenv/config";
import { createReportWorker } from "../src/lib/queue";
import { prisma } from "../src/lib/prisma";
import { renderToBuffer } from "@react-pdf/renderer";
import { createElement } from "react";
import { ReportDocument } from "../src/lib/reports/pdf-document";
import type { NumerologyChart } from "../src/lib/numerology";

async function main() {
  const worker = await createReportWorker(async (data) => {
    const jobId = data.jobId as string | undefined;
    if (!jobId) return;
    await prisma.reportJob.update({
      where: { id: jobId },
      data: { status: "processing" },
    });
    try {
      const job = await prisma.reportJob.findUnique({ where: { id: jobId } });
      const payload = job?.payload as { displayName?: string; chart?: NumerologyChart } | null;
      if (!payload?.chart || !payload.displayName) throw new Error("Invalid job payload");
      await renderToBuffer(
        createElement(ReportDocument, {
          displayName: payload.displayName,
          chart: payload.chart,
        }) as Parameters<typeof renderToBuffer>[0]
      );
      await prisma.reportJob.update({
        where: { id: jobId },
        data: { status: "done", pdfUrl: null },
      });
    } catch (e) {
      await prisma.reportJob.update({
        where: { id: jobId },
        data: { status: "failed", error: e instanceof Error ? e.message : "failed" },
      });
    }
  });

  if (!worker) {
    console.error("REDIS_URL missing — worker not started.");
    process.exit(1);
  }

  console.log("Report worker listening…");
}

void main();
