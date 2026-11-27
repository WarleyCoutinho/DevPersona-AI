import assert from "node:assert/strict";
import test from "node:test";
import { canExecuteWrite } from "./index.js";

test("blocks writes in read-only mode", () => {
  assert.equal(canExecuteWrite({ policy: "read_only", userRequestedWrite: true, planValidated: true, humanApproved: true }), false);
});

test("requires explicit intent, validated plan and human approval", () => {
  assert.equal(canExecuteWrite({ policy: "write_requires_approval", userRequestedWrite: true, planValidated: true, humanApproved: false }), false);
  assert.equal(canExecuteWrite({ policy: "write_requires_approval", userRequestedWrite: true, planValidated: true, humanApproved: true }), true);
});
