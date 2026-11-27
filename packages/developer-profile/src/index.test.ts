import assert from "node:assert/strict";
import test from "node:test";

import {
  developerProfileSchema,
  parseDeveloperProfile,
} from "./index.js";

test("creates a safe default profile for a developer", () => {
  const profile = parseDeveloperProfile({ displayName: "Ada" });

  assert.equal(profile.displayName, "Ada");
  assert.equal(profile.role, "");
  assert.deepEqual(profile.languages, []);
  assert.deepEqual(profile.frameworks, []);
  assert.deepEqual(profile.tools, []);
  assert.deepEqual(profile.architecturePreferences, []);
  assert.deepEqual(profile.codingConventions, []);
  assert.equal(profile.workflowPreferences.planningStyle, "balanced");
  assert.equal(profile.workflowPreferences.requireApprovalForWrites, true);
  assert.deepEqual(profile.approvedRules, []);
  assert.deepEqual(profile.inferredPreferences, []);
});

test("normalizes identity fields", () => {
  const profile = parseDeveloperProfile({
    displayName: "  Ada Lovelace  ",
    role: "  Backend Developer  ",
  });

  assert.equal(profile.displayName, "Ada Lovelace");
  assert.equal(profile.role, "Backend Developer");
});

test("keeps inferred preferences separate from approved rules", () => {
  const profile = parseDeveloperProfile({
    displayName: "Ada",
    inferredPreferences: [
      {
        description: "Prefers small pull requests",
        evidence: ["Three reviewed PRs"],
      },
    ],
  });

  assert.equal(profile.inferredPreferences[0]?.status, "suggested");
  assert.deepEqual(profile.approvedRules, []);
});

test("preserves explicit preference decisions", () => {
  const profile = parseDeveloperProfile({
    displayName: "Ada",
    inferredPreferences: [
      { description: "Use small pull requests", status: "approved" },
      { description: "Use a different formatter", status: "rejected" },
    ],
  });

  assert.equal(profile.inferredPreferences[0]?.status, "approved");
  assert.equal(profile.inferredPreferences[1]?.status, "rejected");
});

test("rejects an empty developer name", () => {
  assert.throws(() => parseDeveloperProfile({ displayName: "   " }));
});

test("rejects invalid workflow preferences", () => {
  assert.throws(() =>
    parseDeveloperProfile({
      displayName: "Ada",
      workflowPreferences: { planningStyle: "random" },
    }),
  );
});

test("rejects empty preference descriptions", () => {
  assert.throws(() =>
    parseDeveloperProfile({
      displayName: "Ada",
      languages: ["   "],
    }),
  );
});

test("rejects invalid inferred preference status", () => {
  assert.throws(() =>
    parseDeveloperProfile({
      displayName: "Ada",
      inferredPreferences: [
        { description: "Use TypeScript", status: "automatic" },
      ],
    }),
  );
});

test("keeps the public schema compatible with existing profile fields", () => {
  const result = developerProfileSchema.safeParse({
    displayName: "Ada",
    role: "Developer",
    languages: ["TypeScript"],
    frameworks: ["Fastify"],
    tools: ["VS Code"],
    architecturePreferences: ["Modular monolith"],
    codingConventions: ["Strict TypeScript"],
    workflowPreferences: {
      planningStyle: "detailed",
      explanationLevel: "concise",
      testStrategy: "test_first",
      askBeforeRefactor: true,
      requireApprovalForWrites: true,
    },
    approvedRules: ["Never use any"],
    inferredPreferences: [],
  });

  assert.equal(result.success, true);
});
