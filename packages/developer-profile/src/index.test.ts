import assert from "node:assert/strict";
import test from "node:test";
import { parseDeveloperProfile } from "./index.js";

test("creates a safe default workflow for a developer", () => {
  const profile = parseDeveloperProfile({ displayName: "Ada" });
  assert.equal(profile.workflowPreferences.requireApprovalForWrites, true);
  assert.deepEqual(profile.approvedRules, []);
  assert.deepEqual(profile.inferredPreferences, []);
});

test("keeps inferred preferences separate from approved rules", () => {
  const profile = parseDeveloperProfile({
    displayName: "Ada",
    inferredPreferences: [{ description: "Prefers small pull requests", evidence: ["Three reviewed PRs"] }],
  });
  assert.equal(profile.inferredPreferences[0]?.status, "suggested");
  assert.deepEqual(profile.approvedRules, []);
});
