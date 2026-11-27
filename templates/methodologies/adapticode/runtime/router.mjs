#!/usr/bin/env node
// Roteador local entre o Claude Code e os modelos. Fala a API Anthropic Messages.
// Cadeia ordenada de upstreams: o primeiro disponível atende; se falhar antes do
// primeiro byte, a MESMA requisição segue para o próximo. Não loga corpo nem headers.
import http from "node:http";
import { appendFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));

const DEFAULT_POLICY = {
  probeTimeoutMs: 15000,
  streamIdleMs: 120000,
  cooldownMs: {
    offline: 30000,
    rateLimit: 120000,
    quota: 600000,
    serverError: 60000,
    timeout: 60000,
  },
};

const DEFAULT_LOCAL_SUFFIX =
  "Você está rodando em um modelo local menor, possivelmente sem internet. " +
  "Siga o CLAUDE.md e as regras do projeto à risca. Trabalhe em um passo pequeno por vez, " +
  "uma ferramenta por vez, e atualize .adapticode-local/handoff.md depois de cada passo. " +
  "Não declare nada concluído sem rodar a verificação.";

const HOP_HEADERS = new Set([
  "connection", "keep-alive", "transfer-encoding", "content-length", "content-encoding",
  "host", "accept-encoding", "upgrade", "proxy-connection", "te", "trailer",
]);

const NETWORK_CODES = new Set([
  "ECONNREFUSED", "ENOTFOUND", "EAI_AGAIN", "ETIMEDOUT", "ECONNRESET", "EHOSTUNREACH",
  "ENETUNREACH", "UND_ERR_CONNECT_TIMEOUT", "UND_ERR_SOCKET",
]);

const normalize = (userConfig, baseDir) => {
  const upstreams = userConfig.upstreams ?? [];
  if (upstreams.length === 0) throw new Error("config.upstreams está vazio");

  const names = new Set();
  const normalized = upstreams.map((u) => {
    if (!u.name || !u.baseUrl) throw new Error("cada upstream precisa de name e baseUrl");
    if (u.tier !== "cloud" && u.tier !== "local") throw new Error(`tier inválido em ${u.name}`);
    if (names.has(u.name)) throw new Error(`upstream duplicado: ${u.name}`);
    names.add(u.name);
    const isLocal = u.tier === "local";
    return {
      model: null,
      apiKeyEnv: null,
      dropFields: isLocal ? ["thinking"] : [],
      stripThinkingBlocks: isLocal,
      maxTokensCap: null,
      systemSuffix: isLocal ? DEFAULT_LOCAL_SUFFIX : null,
      firstByteTimeoutMs: isLocal ? 300000 : 60000,
      ...u,
      baseUrl: u.baseUrl.replace(/\/$/, ""),
    };
  });

  const policy = {
    ...DEFAULT_POLICY,
    ...(userConfig.policy ?? {}),
    cooldownMs: { ...DEFAULT_POLICY.cooldownMs, ...(userConfig.policy?.cooldownMs ?? {}) },
  };

  return {
    listen: { host: "127.0.0.1", port: 8090, ...(userConfig.listen ?? {}) },
    journalPath: resolve(baseDir, userConfig.journalPath ?? "journal.jsonl"),
    policy,
    upstreams: normalized,
  };
};

const errorCode = (err) => err?.cause?.code ?? err?.code;

const classifyStatus = (status, headers, policy) => {
  if (status === 429 || status === 529) {
    const retryAfter = Number(headers.get("retry-after"));
    const cooldownMs =
      Number.isFinite(retryAfter) && retryAfter > 0
        ? Math.min(retryAfter * 1000, 900000)
        : policy.cooldownMs.rateLimit;
    return { reason: `http_${status}`, cooldownMs };
  }
  if (status === 401 || status === 402 || status === 403) {
    return { reason: `http_${status}`, cooldownMs: policy.cooldownMs.quota };
  }
  if ([408, 500, 502, 503, 504].includes(status)) {
    return { reason: `http_${status}`, cooldownMs: policy.cooldownMs.serverError };
  }
  return null;
};

const classifyError = (err, policy) => {
  if (err?.message === "timeout" || err?.message === "stream_idle") {
    return { reason: err.message, cooldownMs: policy.cooldownMs.timeout };
  }
  if (NETWORK_CODES.has(errorCode(err)) || err?.message === "fetch failed") {
    return { reason: "offline", cooldownMs: policy.cooldownMs.offline };
  }
  return { reason: "error", cooldownMs: policy.cooldownMs.serverError };
};

const appendSystem = (body, text) => {
  if (typeof body.system === "string") {
    body.system = `${body.system}\n\n${text}`;
    return;
  }
  if (Array.isArray(body.system)) {
    body.system.push({ type: "text", text });
    return;
  }
  body.system = text;
};

const stripThinking = (body) => {
  if (!Array.isArray(body.messages)) return;
  for (const message of body.messages) {
    if (!Array.isArray(message.content)) continue;
    message.content = message.content.filter(
      (block) => block?.type !== "thinking" && block?.type !== "redacted_thinking",
    );
  }
};

const readBody = (req) =>
  new Promise((resolveBody, rejectBody) => {
    const chunks = [];
    req.on("data", (chunk) => chunks.push(chunk));
    req.on("end", () => resolveBody(Buffer.concat(chunks)));
    req.on("error", rejectBody);
  });

const sendJson = (res, status, payload) => {
  res.writeHead(status, { "content-type": "application/json" });
  res.end(JSON.stringify(payload));
};

export const createRouter = (userConfig, { baseDir = HERE, log = () => {} } = {}) => {
  const config = normalize(userConfig, baseDir);
  const health = new Map(
    config.upstreams.map((u) => [
      u.name,
      { downUntil: 0, failures: 0, lastError: null, recovering: false },
    ]),
  );
  const state = { lastUsed: null, forced: null };

  const journal = (event) => {
    const entry = { ts: new Date().toISOString(), ...event };
    log(`[runtime] ${JSON.stringify(entry)}`);
    try {
      mkdirSync(dirname(config.journalPath), { recursive: true });
      appendFileSync(config.journalPath, `${JSON.stringify(entry)}\n`);
    } catch (err) {
      log(`[runtime] journal indisponível: ${err.message}`);
    }
  };

  const markFailure = (upstream, { reason, cooldownMs }) => {
    const h = health.get(upstream.name);
    h.failures += 1;
    h.downUntil = Date.now() + cooldownMs;
    h.lastError = reason;
    h.recovering = true;
    journal({ event: "failure", upstream: upstream.name, reason, cooldownMs });
  };

  const pickOrder = () => {
    const now = Date.now();
    const available = config.upstreams.filter((u) => health.get(u.name).downUntil <= now);
    const down = config.upstreams
      .filter((u) => !available.includes(u))
      .sort((a, b) => health.get(a.name).downUntil - health.get(b.name).downUntil);
    let ordered = [...available, ...down];
    if (state.forced) {
      const forced = config.upstreams.find((u) => u.name === state.forced);
      if (forced) ordered = [forced, ...ordered.filter((u) => u !== forced)];
    }
    return ordered;
  };

  const switchNotice = (upstream) => {
    if (!state.lastUsed || state.lastUsed === upstream.name) return null;
    return (
      `[runtime] O modelo desta sessão mudou de "${state.lastUsed}" para "${upstream.name}". ` +
      "Releia .adapticode-local/handoff.md, confira o estado real dos arquivos e continue " +
      "do passo marcado. Não recomece a tarefa."
    );
  };

  const prepareBody = (parsed, upstream) => {
    const body = structuredClone(parsed);
    if (upstream.model) body.model = upstream.model;
    for (const field of upstream.dropFields) delete body[field];
    if (upstream.stripThinkingBlocks) stripThinking(body);
    if (upstream.maxTokensCap && body.max_tokens > upstream.maxTokensCap) {
      body.max_tokens = upstream.maxTokensCap;
    }
    const extras = [switchNotice(upstream), upstream.systemSuffix].filter(Boolean);
    if (extras.length > 0) appendSystem(body, extras.join("\n\n"));
    return body;
  };

  const buildHeaders = (incoming, upstream) => {
    const headers = {};
    for (const [key, value] of Object.entries(incoming)) {
      if (!HOP_HEADERS.has(key) && value !== undefined) headers[key] = value;
    }
    headers["accept-encoding"] = "identity";
    if (upstream.apiKeyEnv && process.env[upstream.apiKeyEnv]) {
      headers["x-api-key"] = process.env[upstream.apiKeyEnv];
      headers.authorization = `Bearer ${process.env[upstream.apiKeyEnv]}`;
    }
    return headers;
  };

  const attempt = async (upstream, ctx) => {
    const h = health.get(upstream.name);
    const ac = new AbortController();
    const onClientAbort = () => ac.abort(new Error("client_closed"));
    ctx.clientAc.signal.addEventListener("abort", onClientAbort, { once: true });

    const timeoutMs =
      upstream.tier === "cloud" && h.recovering
        ? Math.min(upstream.firstByteTimeoutMs, config.policy.probeTimeoutMs)
        : upstream.firstByteTimeoutMs;
    const timer = setTimeout(() => ac.abort(new Error("timeout")), timeoutMs);
    const cleanup = () => {
      clearTimeout(timer);
      ctx.clientAc.signal.removeEventListener("abort", onClientAbort);
    };

    try {
      const target = upstream.baseUrl + ctx.url.pathname + ctx.url.search;
      let body;
      if (ctx.raw.length > 0) {
        body =
          ctx.parsed && ctx.isMessages
            ? Buffer.from(JSON.stringify(prepareBody(ctx.parsed, upstream)))
            : ctx.raw;
      }
      const response = await fetch(target, {
        method: ctx.req.method,
        headers: buildHeaders(ctx.req.headers, upstream),
        body,
        signal: ac.signal,
      });

      const failure = classifyStatus(response.status, response.headers, config.policy);
      if (failure) {
        await response.body?.cancel().catch(() => {});
        cleanup();
        return { ok: false, ...failure };
      }

      const reader = response.body ? response.body.getReader() : null;
      const first = reader ? await reader.read() : { done: true };
      cleanup();
      return { ok: true, response, reader, first, ac };
    } catch (err) {
      cleanup();
      if (ctx.clientAc.signal.aborted) return { ok: false, aborted: true };
      return { ok: false, ...classifyError(err, config.policy) };
    }
  };

  const commit = async (upstream, result, res) => {
    const h = health.get(upstream.name);
    if (result.response.ok) {
      if (h.recovering) journal({ event: "recovered", upstream: upstream.name });
      h.recovering = false;
      h.failures = 0;
      h.downUntil = 0;
      h.lastError = null;
    }
    if (state.lastUsed !== upstream.name) {
      journal({ event: "switch", from: state.lastUsed, to: upstream.name });
      state.lastUsed = upstream.name;
    }

    const outHeaders = {};
    result.response.headers.forEach((value, key) => {
      if (!HOP_HEADERS.has(key)) outHeaders[key] = value;
    });
    outHeaders["x-adapticode-upstream"] = upstream.name;
    res.writeHead(result.response.status, outHeaders);

    res.on("close", () => {
      if (!res.writableFinished) result.ac.abort(new Error("client_closed"));
    });

    let idle;
    const armIdle = () => {
      clearTimeout(idle);
      idle = setTimeout(() => result.ac.abort(new Error("stream_idle")), config.policy.streamIdleMs);
    };

    try {
      armIdle();
      let chunk = result.first;
      while (chunk && !chunk.done) {
        res.write(chunk.value);
        armIdle();
        chunk = await result.reader.read();
      }
      clearTimeout(idle);
      res.end();
    } catch (err) {
      clearTimeout(idle);
      if (err?.message !== "client_closed") {
        markFailure(upstream, classifyError(err, config.policy));
      }
      // Fecha o socket para o cliente repetir a requisição, que já vai para o próximo upstream.
      res.destroy();
    }
  };

  const countTokens = async (req, res, url, raw) => {
    // O Ollama não suporta count_tokens e pode travar com endpoint desconhecido: só a nuvem tenta.
    for (const upstream of pickOrder().filter((u) => u.tier === "cloud")) {
      try {
        const response = await fetch(upstream.baseUrl + url.pathname + url.search, {
          method: "POST",
          headers: buildHeaders(req.headers, upstream),
          body: raw,
          signal: AbortSignal.timeout(10000),
        });
        if (response.ok) {
          const buffer = Buffer.from(await response.arrayBuffer());
          res.writeHead(200, { "content-type": "application/json" });
          res.end(buffer);
          return;
        }
      } catch {
        // tenta o próximo upstream
      }
    }
    sendJson(res, 200, { input_tokens: Math.ceil(raw.length / 4) });
  };

  const status = () => {
    const now = Date.now();
    return {
      active: state.lastUsed,
      forced: state.forced,
      upstreams: config.upstreams.map((u) => {
        const h = health.get(u.name);
        return {
          name: u.name,
          tier: u.tier,
          available: h.downUntil <= now,
          downForMs: Math.max(0, h.downUntil - now),
          failures: h.failures,
          lastError: h.lastError,
        };
      }),
    };
  };

  const handle = async (req, res) => {
    const url = new URL(req.url, "http://127.0.0.1");

    if (url.pathname === "/__status" && req.method === "GET") {
      sendJson(res, 200, status());
      return;
    }
    if (url.pathname === "/__force" && req.method === "POST") {
      const to = url.searchParams.get("to");
      if (to === "auto") {
        state.forced = null;
      } else if (config.upstreams.some((u) => u.name === to)) {
        state.forced = to;
      } else {
        sendJson(res, 400, { error: "upstream desconhecido", valid: ["auto", ...config.upstreams.map((u) => u.name)] });
        return;
      }
      journal({ event: "forced", to: state.forced ?? "auto" });
      sendJson(res, 200, status());
      return;
    }

    const raw = await readBody(req);
    if (url.pathname.endsWith("/count_tokens")) {
      await countTokens(req, res, url, raw);
      return;
    }

    let parsed = null;
    if (raw.length > 0 && /json/.test(req.headers["content-type"] ?? "")) {
      try {
        parsed = JSON.parse(raw.toString("utf8"));
      } catch {
        parsed = null;
      }
    }

    const clientAc = new AbortController();
    res.on("close", () => {
      if (!res.writableFinished) clientAc.abort(new Error("client_closed"));
    });

    const ctx = { req, url, raw, parsed, isMessages: url.pathname.endsWith("/v1/messages"), clientAc };
    const tried = [];

    for (const upstream of pickOrder()) {
      const result = await attempt(upstream, ctx);
      if (result.ok) {
        await commit(upstream, result, res);
        return;
      }
      if (result.aborted) return;
      markFailure(upstream, result);
      tried.push(`${upstream.name}: ${result.reason}`);
    }

    sendJson(res, 502, {
      type: "error",
      error: {
        type: "api_error",
        message: `Nenhum modelo disponível agora (${tried.join("; ")}). Verifique a rede, o fcc-claude e o Ollama.`,
      },
    });
  };

  const server = http.createServer((req, res) => {
    handle(req, res).catch((err) => {
      journal({ event: "router_error", reason: err.message });
      if (!res.headersSent) {
        sendJson(res, 500, { type: "error", error: { type: "api_error", message: "Erro interno do roteador" } });
      } else {
        res.destroy();
      }
    });
  });

  return { server, config, state, health };
};

const main = () => {
  const configPath = resolve(process.env.ADAPTICODE_RUNTIME_CONFIG ?? resolve(HERE, "config.json"));
  if (!existsSync(configPath)) {
    console.error(`Config não encontrada: ${configPath}\nCopie config.example.json para config.json e ajuste.`);
    process.exit(1);
  }
  const userConfig = JSON.parse(readFileSync(configPath, "utf8"));
  const { server, config } = createRouter(userConfig, { baseDir: dirname(configPath), log: console.error });
  server.listen(config.listen.port, config.listen.host, () => {
    console.error(`[runtime] ouvindo em http://${config.listen.host}:${config.listen.port}`);
    console.error(`[runtime] cadeia: ${config.upstreams.map((u) => `${u.name}(${u.tier})`).join(" -> ")}`);
  });
};

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main();
