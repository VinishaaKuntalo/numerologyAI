import type { Queue, Worker, JobsOptions } from "bullmq";
import type IORedis from "ioredis";

const REPORT_QUEUE = "report-generation";

let sharedConnection: IORedis | null = null;

async function getConnection(): Promise<IORedis | null> {
  const url = process.env.REDIS_URL;
  if (!url) return null;
  if (!sharedConnection) {
    const { default: IORedisCtor } = await import("ioredis");
    sharedConnection = new IORedisCtor(url, { maxRetriesPerRequest: null });
  }
  return sharedConnection;
}

let reportQueue: Queue | null = null;

export async function getReportQueue(): Promise<Queue | null> {
  if (!process.env.REDIS_URL) return null;
  if (reportQueue) return reportQueue;
  const conn = await getConnection();
  if (!conn) return null;
  const { Queue: Q } = await import("bullmq");
  reportQueue = new Q(REPORT_QUEUE, { connection: conn });
  return reportQueue;
}

export async function enqueueReportJob(
  jobName: string,
  data: Record<string, unknown>,
  opts?: JobsOptions
): Promise<{ id: string } | null> {
  const q = await getReportQueue();
  if (!q) return null;
  const job = await q.add(jobName, data, opts);
  return { id: job.id! };
}

export async function createReportWorker(
  processor: (data: Record<string, unknown>) => Promise<void>
): Promise<Worker | null> {
  const conn = await getConnection();
  if (!conn) return null;
  const { Worker: W } = await import("bullmq");
  return new W(
    REPORT_QUEUE,
    async (job) => {
      await processor(job.data as Record<string, unknown>);
    },
    { connection: conn }
  );
}
