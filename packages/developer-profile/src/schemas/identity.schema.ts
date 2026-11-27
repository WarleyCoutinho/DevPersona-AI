import { z } from "zod";

export const identitySchema = z.object({
  displayName: z.string().trim().min(1).max(80),
  role: z.string().trim().max(120).default(""),
});
