import { z } from "zod";

export const preferenceSchema = z.string().trim().min(1).max(240);

export const inferredPreferenceSchema = z.object({
  description: preferenceSchema,
  status: z.enum(["suggested", "approved", "rejected"]).default("suggested"),
  evidence: z.array(preferenceSchema).default([]),
});

export const preferencesSchema = z.object({
  languages: z.array(preferenceSchema).default([]),
  frameworks: z.array(preferenceSchema).default([]),
  tools: z.array(preferenceSchema).default([]),
  approvedRules: z.array(preferenceSchema).default([]),
  inferredPreferences: z.array(inferredPreferenceSchema).default([]),
});
