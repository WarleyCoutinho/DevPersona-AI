import assert from "node:assert/strict";
import test from "node:test";
import { validateExperience } from "./index.js";

test("rejects experiences without evidence", () => {
  assert.throws(() => validateExperience({ title: "Bad", context: "context", attemptedAction: "action", outcome: "success", evidence: [] }));
});

test("accepts a documented experience", () => {
  const experience = validateExperience({ title: "Fix build", context: "Build failed", attemptedAction: "Corrected type", outcome: "success", evidence: ["pnpm build passed"] });
  assert.equal(experience.approvedByDeveloper, false);
});
