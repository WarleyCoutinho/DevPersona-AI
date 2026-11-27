import assert from "node:assert/strict";
import test from "node:test";
import { parseProjectProfile } from "./index.js";

test("applies safe defaults to a minimal project profile", () => {
  const profile = parseProjectProfile({ project: { name: "Example" } });
  assert.equal(profile.version, 1);
  assert.deepEqual(profile.stack.languages, []);
  assert.equal(profile.agent.requireApprovalForWrites, true);
});

test("rejects a project profile without a project name", () => {
  assert.throws(() => parseProjectProfile({ project: { name: " " } }));
});
