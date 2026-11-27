import { z } from "zod";

const preference = z.string().trim().min(1).max(240);

export const developerProfileSchema = z.object({
  displayName: z.string().trim().min(1).max(80),
  role: z.string().trim().max(120).default(""),
  languages: z.array(preference).default([]),
  frameworks: z.array(preference).default([]),
  tools: z.array(preference).default([]),
  architecturePreferences: z.array(preference).default([]),
  codingConventions: z.array(preference).default([]),
  workflowPreferences: z.object({
    planningStyle: z.enum(["detailed", "balanced", "direct"]).default("balanced"),
    explanationLevel: z.enum(["detailed", "balanced", "concise"]).default("balanced"),
    testStrategy: z.enum(["test_first", "tests_after", "contextual"]).default("contextual"),
    askBeforeRefactor: z.boolean().default(true),
    requireApprovalForWrites: z.boolean().default(true),
  }).prefault({}),
  approvedRules: z.array(preference).default([]),
  inferredPreferences: z.array(z.object({
    description: preference,
    status: z.enum(["suggested", "approved", "rejected"]).default("suggested"),
    evidence: z.array(preference).default([]),
  })).default([]),
});

export type DeveloperProfileInput = z.input<typeof developerProfileSchema>;
export type DeveloperProfile = z.output<typeof developerProfileSchema>;
export const parseDeveloperProfile = (input: unknown): DeveloperProfile => developerProfileSchema.parse(input);
