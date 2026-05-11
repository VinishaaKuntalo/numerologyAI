import { z } from "zod";

const systemSchema = z.enum(["pythagorean", "chaldean"]);

export const chartRequestSchema = z.object({
  displayName: z.string().min(1).max(120),
  birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  birthName: z.string().min(2).max(200),
  system: systemSchema.default("pythagorean"),
  persist: z.boolean().optional(),
  userId: z.string().optional(),
});

export const chatRequestSchema = z.object({
  sessionId: z.string().optional(),
  profileId: z.string().optional(),
  displayName: z.string().min(1).max(120),
  birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  birthName: z.string().min(2).max(200),
  system: systemSchema.default("pythagorean"),
  message: z.string().min(1).max(8000),
});

export const forecastRequestSchema = z.object({
  displayName: z.string().min(1),
  birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  birthName: z.string().min(2),
  system: systemSchema.default("pythagorean"),
  horizonDays: z.number().int().min(7).max(90).default(30),
  /** `weekly_only` avoids a second LLM call (faster, fits tight serverless limits). */
  aiMode: z.enum(["off", "weekly_only", "full"]).default("full"),
});

export const compatibilityRequestSchema = z.object({
  system: systemSchema.default("pythagorean"),
  kind: z.enum(["romantic", "friendship", "business"]).default("romantic"),
  a: z.object({
    displayName: z.string().min(1),
    birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    birthName: z.string().min(2),
  }),
  b: z.object({
    displayName: z.string().min(1),
    birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    birthName: z.string().min(2),
  }),
});
