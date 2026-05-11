import OpenAI from "openai";
import { ORACLE_SYSTEM_PROMPT } from "./prompts/system";
import { chatUserWrapper } from "./prompts/templates";

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

export function isAiConfigured(): boolean {
  return Boolean(openai);
}

export async function streamNumerologistReply(params: {
  ragBlock: string;
  userMessage: string;
  history: { role: "user" | "assistant" | "system"; content: string }[];
  /** Optional memory synthesis from prior long threads */
  memorySummary?: string | null;
}): Promise<ReadableStream<Uint8Array>> {
  if (!openai) {
    throw new Error("OPENAI_API_KEY missing");
  }

  const summaryLine = params.memorySummary?.trim()
    ? `\nLONG-THREAD MEMORY SUMMARY:\n${params.memorySummary.trim()}\n`
    : "";

  const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
    { role: "system", content: ORACLE_SYSTEM_PROMPT + summaryLine },
    ...params.history.slice(-24).map((m) => ({
      role: m.role,
      content: m.content,
    })),
    {
      role: "user",
      content: chatUserWrapper(params.userMessage, params.ragBlock),
    },
  ];

  const response = await openai.chat.completions.create({
    model: process.env.OPENAI_CHAT_MODEL ?? "gpt-4o-mini",
    stream: true,
    temperature: 0.72,
    messages,
  });

  const encoder = new TextEncoder();
  return new ReadableStream({
    async start(controller) {
      try {
        for await (const part of response) {
          const token = part.choices[0]?.delta?.content ?? "";
          if (token) controller.enqueue(encoder.encode(token));
        }
        controller.close();
      } catch (e) {
        controller.error(e);
      }
    },
  });
}

export async function generateStructuredInsight(params: {
  ragBlock: string;
  focus: "dashboard_feed" | "weekly" | "daily";
}): Promise<string> {
  if (!openai) throw new Error("OPENAI_API_KEY missing");

  const focusInstruction =
    params.focus === "dashboard_feed"
      ? "Write 2 short paragraphs: a cinematic headline + a nuanced reading weaving 3+ chart elements."
      : params.focus === "weekly"
        ? "Write a weekly energetic weather report (3 paragraphs) anchored in personal year/month tones."
        : "Write a concise daily note (120–180 words) keyed to personal day + life path.";

  const ms = Number(process.env.OPENAI_REQUEST_TIMEOUT_MS ?? "20000");
  const timeoutMs = Number.isFinite(ms) && ms > 0 ? Math.min(ms, 120_000) : 20_000;

  const res = await openai.chat.completions.create(
    {
      model: process.env.OPENAI_CHAT_MODEL ?? "gpt-4o-mini",
      temperature: 0.75,
      messages: [
        { role: "system", content: ORACLE_SYSTEM_PROMPT },
        {
          role: "user",
          content: `${focusInstruction}\n\nCONTEXT:\n${params.ragBlock}`,
        },
      ],
    },
    { signal: AbortSignal.timeout(timeoutMs) }
  );

  return res.choices[0]?.message?.content?.trim() ?? "";
}
