import { z } from "zod";

const nonEmptyString = z.string().trim().min(1).max(160);

export const projectProfileSchema = z.object({
  version: z.literal(1).default(1),
  project: z.object({
    name: nonEmptyString,
    description: z.string().trim().max(2000).default(""),
  }),
  stack: z.object({
    languages: z.array(nonEmptyString).default([]),
    backend: z.array(nonEmptyString).default([]),
    frontend: z.array(nonEmptyString).default([]),
    infrastructure: z.array(nonEmptyString).default([]),
  }).prefault({}),
  standards: z.object({
    coding: z.array(nonEmptyString).default([]),
    architecture: z.array(nonEmptyString).default([]),
    testing: z.array(nonEmptyString).default([]),
    security: z.array(nonEmptyString).default([]),
  }).prefault({}),
  agent: z.object({
    instructions: z.array(z.string().trim().min(1).max(2000)).default([]),
    requireApprovalForWrites: z.boolean().default(true),
  }).prefault({}),
});

export type ProjectProfileInput = z.input<typeof projectProfileSchema>;
export type ProjectProfile = z.output<typeof projectProfileSchema>;

export const parseProjectProfile = (input: unknown): ProjectProfile => projectProfileSchema.parse(input);
