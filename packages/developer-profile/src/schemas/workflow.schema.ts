import { z } from "zod";

export const workflowPreferencesSchema = z.object({
  planningStyle: z.enum(["detailed", "balanced", "direct"]).default("balanced"),
  explanationLevel: z.enum(["detailed", "balanced", "concise"]).default("balanced"),
  testStrategy: z.enum(["test_first", "tests_after", "contextual"]).default("contextual"),
  askBeforeRefactor: z.boolean().default(true),
  requireApprovalForWrites: z.boolean().default(true),
});

export const workflowSchema = z.object({
  workflowPreferences: workflowPreferencesSchema.prefault({}),
});
