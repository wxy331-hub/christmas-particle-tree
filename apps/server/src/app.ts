import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { isIP } from "node:net";
import { resolve } from "node:path";
import { openCardDatabase } from "./db.js";
import { ApiError, cardNotFound } from "./errors.js";
import { presets } from "./presets.js";
import { SlidingWindowRateLimiter, type RateLimitOptions } from "./rateLimit.js";
import { findStaticRoot, serveStatic } from "./static.js";
import { optionalToken, requireSparkToken, validateCard, validateSlug } from "./validation.js";

type LimitOverrides = Partial<Pick<RateLimitOptions, "windowMs" | "maxRequests">>;

export interface AppServerOptions {
  dbPath?: string;
  now?: () => number;
  createRateLimit?: LimitOverrides;
  sparkRateLimit?: LimitOverrides;
  trustProxy?: boolean | "loopback" | readonly string[];
  corsOrigin?: string | readonly string[];
  staticWebDir?: string;
}

const maxBodyBytes = 16 * 1024;
const jsonContentType = "application/json; charset=utf-8";

function json(response: ServerResponse, status: number, body: unknown) {
  response.writeHead(status, { "Content-Type": jsonContentType });
  response.end(JSON.stringify(body));
}

function payloadTooLarge() {
  return new ApiError(413, "PAYLOAD_TOO_LARGE", "请求体最多 16 KiB");
}

async function readJson(request: IncomingMessage, allowEmpty = false): Promise<unknown> {
  if (Number(request.headers["content-length"]) > maxBodyBytes) throw payloadTooLarge();
  const chunks: Buffer[] = [];
  let length = 0;
  // 流式请求也按字节限长。超限退出迭代时保留连接，让客户端能收到 413。
  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    length += chunk.length;
    if (length > maxBodyBytes) throw payloadTooLarge();
    chunks.push(chunk);
  }
  if (allowEmpty && length === 0) return {};
  try {
    const text = new TextDecoder("utf-8", { fatal: true }).decode(Buffer.concat(chunks, length));
    return JSON.parse(text);
  } catch {
    throw new ApiError(400, "INVALID_JSON", "请求体不是有效的 JSON");
  }
}

function matchRoute(path: string) {
  if (path === "/api/health") return { name: "health", method: "GET" } as const;
  if (path === "/api/presets") return { name: "presets", method: "GET" } as const;
  if (path === "/api/cards") return { name: "create", method: "POST" } as const;
  const card = /^\/api\/cards\/([^/]+)(\/spark)?$/.exec(path);
  if (!card?.[1]) return undefined;
  return card[2]
    ? { name: "spark", method: "POST", slug: card[1] } as const
    : { name: "view", method: "GET", slug: card[1] } as const;
}

function headerToken(request: IncomingMessage) {
  const token = request.headers["x-spark-token"];
  return typeof token === "string" ? token : undefined;
}

export function parseTrustProxy(raw?: string): NonNullable<AppServerOptions["trustProxy"]> {
  const value = raw?.trim();
  if (!value || value === "false" || value === "0") return false;
  if (value === "true" || value === "1") return true;
  if (value === "loopback") return "loopback";
  return value.split(",").map(ip => ip.trim()).filter(Boolean);
}

function normalizeIp(value: string): string | undefined {
  const ip = value.trim();
  const family = isIP(ip);
  if (!family || ip.includes("%")) return undefined;
  // 统一成 IPv6 的规范写法，让 IPv4 与其 IPv4-mapped 表示共用同一个键。
  const ipv6 = family === 4 ? `::ffff:${ip}` : ip;
  return new URL(`http://[${ipv6}]`).hostname.slice(1, -1);
}

function clientIp(request: IncomingMessage, trustProxy: boolean | ReadonlySet<string>) {
  const remote = request.socket.remoteAddress ?? "";
  if (!trustProxy) return remote;
  const peer = normalizeIp(remote) ?? remote;
  if (trustProxy !== true && !trustProxy.has(peer)) return peer;

  const header = request.headers["x-forwarded-for"];
  if (!header) return peer;
  const hops = (Array.isArray(header) ? header.join(",") : header).split(",");
  // 指定代理时，从最靠近服务的一端向外找，到第一个非受信地址为止。
  if (trustProxy !== true) hops.reverse();
  let client = peer;
  for (const hop of hops) {
    const ip = normalizeIp(hop);
    if (!ip) continue;
    client = ip;
    if (trustProxy === true || !trustProxy.has(ip)) break;
  }
  return client;
}

function checkLimit(limiter: SlidingWindowRateLimiter, ip: string) {
  const seconds = limiter.take(ip);
  if (seconds !== undefined) {
    throw new ApiError(429, "RATE_LIMITED", "请求过于频繁，请稍后再试", { retryAfterSeconds: seconds });
  }
}

/** 构造独立的 HTTP 服务与数据库连接。调用者负责 listen，结束时 await close()。 */
export function createAppServer(options: AppServerOptions = {}) {
  const now = options.now ?? Date.now;
  const createLimit = new SlidingWindowRateLimiter({ windowMs: 60_000, maxRequests: 12, ...options.createRateLimit, now });
  const sparkLimit = new SlidingWindowRateLimiter({ windowMs: 60_000, maxRequests: 30, ...options.sparkRateLimit, now });
  const policy = options.trustProxy ?? false;
  const trustProxy = typeof policy === "boolean" ? policy : new Set(
    (policy === "loopback" ? ["127.0.0.1", "::1"] : policy).map(normalizeIp).filter((ip): ip is string => ip !== undefined),
  );
  const configured = options.corsOrigin ?? process.env.CORS_ORIGIN;
  const origins = configured === undefined ? undefined : new Set(
    (typeof configured === "string" ? configured.split(",") : configured).map(origin => origin.trim()),
  );
  const staticRoot = findStaticRoot(options.staticWebDir);
  const db = openCardDatabase(options.dbPath ?? resolve(import.meta.dirname, "../data/christmas.sqlite"));

  async function handle(request: IncomingMessage, response: ServerResponse) {
    const target = request.url ?? "/";
    const queryAt = target.indexOf("?");
    const path = queryAt < 0 ? target : target.slice(0, queryAt);
    if (path !== "/api" && !path.startsWith("/api/")) {
      if (staticRoot && (request.method === "GET" || request.method === "HEAD") &&
          await serveStatic(staticRoot, path, request.method === "HEAD", response)) return;
      throw new ApiError(404, "NOT_FOUND", "未找到该资源");
    }

    response.setHeader("Content-Type", jsonContentType);
    response.setHeader("Cache-Control", "no-store");
    response.setHeader("Vary", "Origin");
    response.setHeader("Access-Control-Expose-Headers", "Retry-After");
    const origin = request.headers.origin;
    if (origin && (origins ? origins.has("*") || origins.has(origin)
      : /^https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?::\d{1,5})?$/i.test(origin))) {
      response.setHeader("Access-Control-Allow-Origin", origins?.has("*") ? "*" : origin);
    }
    const route = matchRoute(path);
    if (!route) throw new ApiError(404, "NOT_FOUND", "未找到该接口");
    if (request.method === "OPTIONS") {
      response.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
      response.setHeader("Access-Control-Allow-Headers", "Content-Type, X-Spark-Token");
      response.writeHead(204);
      response.end();
      return;
    }
    if (request.method !== route.method) {
      response.setHeader("Allow", route.method + ", OPTIONS");
      throw new ApiError(405, "METHOD_NOT_ALLOWED", "该接口不支持此请求方法");
    }

    switch (route.name) {
      case "health":
        db.checkHealth();
        json(response, 200, { status: "ok", sqlite: "ready", timestamp: new Date(now()).toISOString() });
        return;
      case "presets":
        json(response, 200, { presets });
        return;
      case "create": {
        checkLimit(createLimit, clientIp(request, trustProxy));
        const input = validateCard(await readJson(request));
        const card = db.createCard(input, new Date(now()).toISOString());
        json(response, 201, { card, sharePath: "/c/" + card.slug });
        return;
      }
      case "view": {
        const query = new URLSearchParams(queryAt < 0 ? "" : target.slice(queryAt + 1));
        const token = optionalToken(headerToken(request) ?? query.get("sparkToken"));
        json(response, 200, db.recordView(validateSlug(route.slug), token));
        return;
      }
      case "spark": {
        const slug = validateSlug(route.slug);
        if (!db.hasCard(slug)) throw cardNotFound();
        const token = requireSparkToken(await readJson(request, true), headerToken(request));
        const ip = clientIp(request, trustProxy);
        const result = db.spark(slug, token, new Date(now()).toISOString(), () => checkLimit(sparkLimit, ip));
        json(response, 200, result);
      }
    }
  }

  const server = createServer((request, response) => {
    void handle(request, response).catch((cause: unknown) => {
      request.resume();
      if (response.headersSent || response.destroyed) {
        response.destroy();
        return;
      }
      if (!(cause instanceof ApiError)) console.error("处理请求时发生错误", cause);
      const error = cause instanceof ApiError ? cause : new ApiError(500, "INTERNAL_ERROR", "服务器内部错误");
      if (error.details.retryAfterSeconds !== undefined) response.setHeader("Retry-After", error.details.retryAfterSeconds);
      json(response, error.status, { error: { code: error.code, message: error.message, ...error.details } });
    });
  });

  let closing: Promise<void> | undefined;
  async function shutdown() {
    try {
      if (server.listening) {
        await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
      }
    } finally {
      db.close();
    }
  }
  return { server, close: () => closing ??= shutdown() };
}
