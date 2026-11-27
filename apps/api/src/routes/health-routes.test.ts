import assert from "node:assert/strict";
import test from "node:test";
import { buildApp } from "../server-app.js";

test("health route reports API status", async () => {
  const app = await buildApp();
  const response = await app.inject({ method: "GET", url: "/health" });
  assert.equal(response.statusCode, 200);
  assert.deepEqual(response.json(), { status: "ok", service: "devpersona-api" });
  await app.close();
});
