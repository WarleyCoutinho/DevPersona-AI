import { z } from "zod";

import { codingStyleSchema } from "./schemas/coding-style.schema.js";
import { identitySchema } from "./schemas/identity.schema.js";
import { preferencesSchema } from "./schemas/preferences.schema.js";
import { workflowSchema } from "./schemas/workflow.schema.js";

export {
  codingStyleSchema,
  identitySchema,
  preferencesSchema,
  preferenceSchema,
  inferredPreferenceSchema,
  workflowPreferencesSchema,
  workflowSchema,
} from "./schemas/index.js";

export const developerProfileSchema = z.object({
  ...identitySchema.shape,
  ...preferencesSchema.shape,
  ...codingStyleSchema.shape,
  ...workflowSchema.shape,
});

export type DeveloperProfileInput = z.input<typeof developerProfileSchema>;
export type DeveloperProfile = z.output<typeof developerProfileSchema>;

export const parseDeveloperProfile = (
  input: unknown,
): DeveloperProfile => developerProfileSchema.parse(input);
