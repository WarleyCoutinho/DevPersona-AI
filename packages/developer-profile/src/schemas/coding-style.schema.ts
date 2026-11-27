import { z } from "zod";

import { preferenceSchema } from "./preferences.schema.js";

export const codingStyleSchema = z.object({
  architecturePreferences: z.array(preferenceSchema).default([]),
  codingConventions: z.array(preferenceSchema).default([]),
});
