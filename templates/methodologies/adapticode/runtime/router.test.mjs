import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { mkdtempSync, readFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createRouter } from "./router.mjs";

const listen = (server) =>
  new Promise((res) => server.listen(0, "127.0.0.1", () => res(server.address().port)));
const close = (server) => new Promise((res) => server.close(() => res()));

const makeMock = () => {
  const mock = { hits: 0, bodies: [], mode: "ok", chunks: ["a", "b", "c"] };
  mock.server = http.createServer(async (req, res) => {
    const parts = [];
    for await (const p of req) parts.push(p);
    const raw = Buffer.concat(parts).toString("utf8");
    mock.hits += 1;
    mock.bodies.push(raw ? JSON.parse(raw) : null);
    if (mode(mock) === "429") {
      res.writeHead(429, { "retry-after": "1", "content-type": "application/json" });
      return res.end('{"type":"error"}');
    }
    if (mode(mock) === "500") {
      res.writeHead(500);
      return res.end("boom");
    }
    if (mode(mock) === "stall") return; // nunca responde
    res.writeHead(200, { "content-type": "text/event-stream" });
    for (const c of mock.chunks) {
      res.write(`data: ${c}\n\n`);
      await new Promise((r) => setTimeout(r, 5));
    }
    res.end();
  });
  return mock;
};
const mode = (m) => m.mode;

let cloud, local, router, routerPort, dir;

const startRouter = async (policyOverride = {}) => {
  dir = mkdtempSync(join(tmpdir(), "rt-"));
  const cloudPort = await listen(cloud.server);
  const localPort = await listen(local.server);
  router = createRouter(
    {
      upstreams: [
        { name: "fcc", tier: "cloud", baseUrl: `http://127.0.0.1:${cloudPort}`, model: "cloud-model", firstByteTimeoutMs: 300 },
        { name: "ollama", tier: "local", baseUrl: `http://127.0.0.1:${localPort}`, model: "local-model" },
      ],
      policy: { probeTimeoutMs: 300, cooldownMs: { rateLimit: 400, offline: 400, serverError: 400, timeout: 400, quota: 400 }, ...policyOverride },
    },
    { baseDir: dir },
  );
  routerPort = await listen(router.server);
};

const call = async (extra = {}) => {
  const body = {
    model: "claude-opus-whatever",
    max_tokens: 8000,
    system: "SYS",
    stream: true,
    messages: [
      { role: "assistant", content: [{ type: "thinking", thinking: "x", signature: "s" }, { type: "text", text: "hi" }] },
      { role: "user", content: "oi" },
    ],
    thinking: { type: "enabled", budget_tokens: 1000 },
    ...extra,
  };
  const res = await fetch(`http://127.0.0.1:${routerPort}/v1/messages`, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: "Bearer x" },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  return { status: res.status, upstream: res.headers.get("x-adapticode-upstream"), text };
};

const journalEvents = () =>
  readFileSync(join(dir, "journal.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l));

beforeEach(() => {
  cloud = makeMock();
  local = makeMock();
});
afterEach(async () => {
  for (const s of [router?.server, cloud.server, local.server]) {
    if (s?.listening) {
      s.closeAllConnections?.();
      await close(s);
    }
  }
});

test("nuvem saudável atende, troca o model e não injeta aviso", async () => {
  await startRouter();
  const r = await call();
  assert.equal(r.status, 200);
  assert.equal(r.upstream, "fcc");
  assert.equal(r.text, "data: a\n\ndata: b\n\ndata: c\n\n");
  assert.equal(cloud.bodies[0].model, "cloud-model");
  assert.equal(cloud.bodies[0].system, "SYS");
  assert.equal(local.hits, 0);
});

test("429 na nuvem: mesma requisição cai no local, com aviso, sem thinking e com model local", async () => {
  cloud.mode = "429";
  await startRouter();
  const first = await call();
  assert.equal(first.status, 200);
  assert.equal(first.upstream, "ollama");
  const sent = local.bodies[0];
  assert.equal(sent.model, "local-model");
  assert.equal(sent.thinking, undefined);
  assert.ok(sent.messages[0].content.every((b) => b.type !== "thinking"));
  assert.match(sent.system, /modelo local menor/);
  const events = journalEvents().map((e) => e.event);
  assert.ok(events.includes("failure") && events.includes("switch"));
});

test("durante o cooldown a nuvem nem é consultada; o aviso de troca aparece uma vez", async () => {
  await startRouter();
  const first = await call();
  assert.equal(first.upstream, "fcc");
  cloud.mode = "500";
  const second = await call();
  assert.equal(second.upstream, "ollama");
  assert.match(local.bodies.at(-1).system, /mudou de "fcc" para "ollama"/);
  const cloudHits = cloud.hits;
  const third = await call();
  assert.equal(third.upstream, "ollama");
  assert.equal(cloud.hits, cloudHits);
  assert.doesNotMatch(local.bodies.at(-1).system, /mudou de/);
});

test("volta para a nuvem quando o cooldown acaba e ela se recupera", async () => {
  cloud.mode = "429";
  await startRouter();
  assert.equal((await call()).upstream, "ollama");
  cloud.mode = "ok";
  await new Promise((r) => setTimeout(r, 450));
  // O mock manda retry-after: 1 (segundo); aos 450 ms o roteador ainda deve respeitar a espera.
  assert.equal((await call()).upstream, "ollama");
  await new Promise((r) => setTimeout(r, 700));
  const back = await call();
  assert.equal(back.upstream, "fcc");
  assert.match(cloud.bodies.at(-1).system, /mudou de "ollama" para "fcc"/);
  assert.ok(journalEvents().some((e) => e.event === "recovered"));
});

test("nuvem fora do ar (conexão recusada) cai no local", async () => {
  await startRouter();
  cloud.server.closeAllConnections?.();
  await close(cloud.server);
  const r = await call();
  assert.equal(r.status, 200);
  assert.equal(r.upstream, "ollama");
  assert.ok(journalEvents().some((e) => e.event === "failure" && e.reason === "offline"));
});

test("nuvem que trava sem responder estoura o timeout e cai no local", async () => {
  cloud.mode = "stall";
  await startRouter();
  const t0 = Date.now();
  const r = await call();
  assert.equal(r.upstream, "ollama");
  assert.ok(Date.now() - t0 < 2000);
  assert.ok(journalEvents().some((e) => e.reason === "timeout"));
});

test("/__force fixa o local e 'auto' devolve o controle", async () => {
  await startRouter();
  await fetch(`http://127.0.0.1:${routerPort}/__force?to=ollama`, { method: "POST" });
  assert.equal((await call()).upstream, "ollama");
  await fetch(`http://127.0.0.1:${routerPort}/__force?to=auto`, { method: "POST" });
  assert.equal((await call()).upstream, "fcc");
  const bad = await fetch(`http://127.0.0.1:${routerPort}/__force?to=nada`, { method: "POST" });
  assert.equal(bad.status, 400);
});

test("tudo fora do ar devolve 502 com mensagem clara", async () => {
  cloud.mode = "500";
  local.mode = "500";
  await startRouter();
  const r = await call();
  assert.equal(r.status, 502);
  assert.match(r.text, /Nenhum modelo disponível/);
});

test("400 do upstream é repassado e não dispara failover", async () => {
  await startRouter();
  cloud.server.removeAllListeners("request");
  cloud.server.on("request", (req, res) => {
    req.resume();
    res.writeHead(400, { "content-type": "application/json" });
    res.end('{"error":"bad"}');
  });
  const r = await call();
  assert.equal(r.status, 400);
  assert.equal(r.upstream, "fcc");
  assert.equal(local.hits, 0);
});

test("count_tokens sem suporte nos upstreams devolve estimativa", async () => {
  await startRouter();
  cloud.server.removeAllListeners("request");
  local.server.removeAllListeners("request");
  for (const s of [cloud.server, local.server]) {
    s.on("request", (req, res) => {
      req.resume();
      res.writeHead(404);
      res.end();
    });
  }
  const res = await fetch(`http://127.0.0.1:${routerPort}/v1/messages/count_tokens`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ model: "m", messages: [{ role: "user", content: "x".repeat(400) }] }),
  });
  const json = await res.json();
  assert.equal(res.status, 200);
  assert.ok(json.input_tokens >= 100);
});

test("count_tokens nunca é enviado ao upstream local", async () => {
  await startRouter();
  cloud.server.removeAllListeners("request");
  cloud.server.on("request", (req, res) => {
    req.resume();
    res.writeHead(404);
    res.end();
  });
  const res = await fetch(`http://127.0.0.1:${routerPort}/v1/messages/count_tokens`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ model: "m", messages: [{ role: "user", content: "oi" }] }),
  });
  assert.equal(res.status, 200);
  assert.equal(local.hits, 0);
});
