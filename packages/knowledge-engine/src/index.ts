import { z } from "zod";

export const experienceSchema = z.object({
  title: z.string().trim().min(1).max(160),
  context: z.string().trim().min(1).max(8000),
  attemptedAction: z.string().trim().min(1).max(4000),
  outcome: z.enum(["success", "failure", "partial", "unknown"]),
  evidence: z.array(z.string().trim().min(1)).min(1),
  scope: z.enum(["project", "developer", "general"]).default("project"),
  approvedByDeveloper: z.boolean().default(false),
});

export type ExperienceInput = z.input<typeof experienceSchema>;
export type Experience = z.output<typeof experienceSchema>;

export const validateExperience = (input: unknown): Experience => experienceSchema.parse(input);
