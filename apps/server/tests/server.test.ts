import { once } from "node:events";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { request, type IncomingHttpHeaders, type OutgoingHttpHeaders, type Server } from "node:http";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { text } from "node:stream/consumers";
import { fileURLToPath } from "node:url";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { createAppServer, parsePublicShareOrigin, parseTrustProxy, type AppServerOptions } from "../src/app.js";
import * as cardDatabase from "../src/db.js";
import { buildPublicShareUrl, decodeShareCardHash, encodeShareCardHash, type ShareCardV1Payload } from "../src/shareCodec.js";
import type { CardInput } from "../src/validation.js";

const testDir = fileURLToPath(new URL(".", import.meta.url));
const timestamp = "2026-12-01T10:45:00.000Z";
const origin = "http://localhost:5173";
const greeting = { recipient: "阿宁", message: "圣诞快乐🎄" };
const token = "Token_01";
const jsonType = "application/json; charset=utf-8";
let clockMs = Date.parse(timestamp);
let port: number;
let closeServer: (() => Promise<void>) | undefined;

async function listen(options: AppServerOptions = {}) {
  const { server, close } = createAppServer({ dbPath: ":memory:", now: () => clockMs, ...options });
  closeServer = close;
  await listenOnTestPort(server);
}

async function listenOnTestPort(server: Server) {
  const listening = once(server, "listening");
  server.listen(0, "127.0.0.1");
  await listening;
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("测试服务未取得 TCP 端口");
  port = address.port;
}

afterEach(async () => {
  await closeServer?.();
  closeServer = undefined;
});

interface Reply {
  status: number;
  headers: IncomingHttpHeaders;
  body: string;
}

// 直接传入 HTTP path，保留静态托管测试中的原始路径段。
function send(method: string, path: string, body?: string, headers: OutgoingHttpHeaders = {}): Promise<Reply> {
  return new Promise((resolve, reject) => {
    const outgoing = request({ hostname: "127.0.0.1", port, method, path, headers, agent: false }, response => {
      text(response).then(body => resolve({ status: response.statusCode!, headers: response.headers, body }), reject);
    });
    outgoing.on("error", reject);
    outgoing.end(body);
  });
}

function post(path: string, value: unknown, headers: OutgoingHttpHeaders = {}) {
  return send("POST", path, JSON.stringify(value), { "Content-Type": "application/json", ...headers });
}

function json<T = unknown>(reply: Reply, status: number): T {
  expect(reply.status).toBe(status);
  expect(reply.headers["content-type"]).toBe(jsonType);
  return JSON.parse(reply.body) as T;
}

function expectError(reply: Reply, status: number, code: string, details: {
  field?: string; message?: string; retryAfterSeconds?: number;
} = {}) {
  expect(json(reply, status)).toMatchObject({ error: { code, message: expect.any(String), ...details } });
}

function expectRateLimited(reply: Reply, seconds: number) {
  expectError(reply, 429, "RATE_LIMITED", { retryAfterSeconds: seconds });
  expect(reply.headers["retry-after"]).toBe(String(seconds));
}

type Card = CardInput & { slug: string; sparkCount: number; viewCount: number; createdAt: string };

async function createCard(overrides: Record<string, string> = {}) {
  const reply = await post("/api/cards", { ...greeting, ...overrides });
  const { card, sharePath } = json<{ card: Card; sharePath: string }>(reply, 201);
  expect(card.slug).toMatch(/^[A-Za-z0-9]{8}$/);
  expect(sharePath).toBe("/c/" + card.slug);
  return card;
}

function spark(slug: string, clientToken: string, headers: OutgoingHttpHeaders = {}) {
  return post("/api/cards/" + slug + "/spark", { clientToken }, headers);
}

describe("贺卡 HTTP API", () => {
  beforeEach(async () => {
    clockMs = Date.parse(timestamp);
    await listen({ corsOrigin: origin, staticWebDir: join(testDir, "absent-web-dist") });
  });

  it("健康检查返回 SQLite 状态与 ISO 时间", async () => {
    expect(json(await send("GET", "/api/health"), 200)).toEqual({ status: "ok", sqlite: "ready", timestamp });
  });

  it("三套预设的 ID、名称、描述和默认标志符合契约", async () => {
    expect(json(await send("GET", "/api/presets"), 200)).toEqual({
      presets: [
        {
          id: "douyin-rose-gold", name: "原片樱粉流金", isDefault: true,
          description: "复刻原视频的浅玫瑰粉与银白树身、粉白螺旋丝带与暖金漩涡星盘",
        },
        {
          id: "midnight-amber", name: "黑金琥珀星盘", isDefault: false,
          description: "暖香槟金树身配流金丝带与深琥珀色同心星环",
        },
        {
          id: "aurora-snow", name: "初雪极光银蓝", isDefault: false,
          description: "冰晶银蓝树身配月白流光丝带与冷银极光星盘",
        },
      ],
    });
  });

  it("创建时清洗各字段、归一化 CRLF 并返回短链与初始计数", async () => {
    const card = await createCard({
      presetId: " midnight-amber ", headline: " 冬日来信 ", recipient: " 阿宁 ",
      message: " 平安夜\r\n圣诞快乐🎄 ", sender: " 小周 ",
    });
    expect(card).toMatchObject({
      presetId: "midnight-amber", headline: "冬日来信", recipient: "阿宁",
      message: "平安夜\n圣诞快乐🎄", sender: "小周", sparkCount: 0, viewCount: 0, createdAt: timestamp,
    });
  });

  it("缺省字段、空串和纯空白均按字段回填默认值", async () => {
    for (const headline of [undefined, "", " \t　 "]) {
      const card = await createCard(headline === undefined ? {} : { headline, presetId: headline });
      expect(card).toMatchObject({ presetId: "douyin-rose-gold", headline: "Merry Christmas", sender: "", ...greeting });
    }
  });

  it.each([
    ["instant", "instant"], ["summon", "summon"], [" summon ", "summon"],
    [undefined, "instant"], ["", "instant"], ["   ", "instant"],
  ] as const)("revealMode 为 %j 时，创建与读取均返回 %s", async (value, expected) => {
    const card = await createCard(value === undefined ? {} : { revealMode: value });
    expect(card.revealMode).toBe(expected);
    expect(json(await send("GET", "/api/cards/" + card.slug), 200)).toMatchObject({ card: { revealMode: expected } });
  });

  it.each([
    ["unknown"], [null], [0], [false], [["summon"]], [{}],
    [" \u000B "], ["summon\u000C"], ["in\u0000stant"],
  ] as const)("非法 revealMode %j 返回约定的字段与文案", async revealMode => {
    expectError(await post("/api/cards", { ...greeting, revealMode }), 400, "VALIDATION_ERROR",
      { field: "revealMode", message: "不支持的呈现方式" });
  });

  it.each(["🎄", "👨‍👩‍👧", "雪"])("收件人按用户感知字符计数，24 个 %s 通过、25 个拒绝", async glyph => {
    const recipient = glyph.repeat(24);
    expect(await createCard({ recipient: " " + recipient + " " })).toMatchObject({ recipient });
    expectError(await post("/api/cards", { ...greeting, recipient: recipient + glyph }), 400, "VALIDATION_ERROR",
      { field: "recipient", message: "收件人称呼最多 24 个字符" });
  });

  it.each([
    ["headline", 36, "画面主标题最多 36 个字符"],
    ["message", 160, "祝福内容最多 160 个字符"],
    ["sender", 24, "署名最多 24 个字符"],
  ] as const)("%s 接受长度上限并拒绝多一个字符", async (field, limit, message) => {
    const glyph = "👨‍👩‍👧";
    const value = glyph.repeat(limit);
    expect(await createCard({ [field]: value })).toMatchObject({ [field]: value });
    expectError(await post("/api/cards", { ...greeting, [field]: value + glyph }), 400, "VALIDATION_ERROR",
      { field, message });
  });

  it.each([
    ["recipient", "请填写收件人称呼"], ["message", "请填写祝福内容"],
  ] as const)("%s 缺失或只有空白时返回指定中文报错", async (field, message) => {
    for (const value of [undefined, "  　 "]) {
      expectError(await post("/api/cards", { ...greeting, [field]: value }), 400, "VALIDATION_ERROR", { field, message });
    }
  });

  it.each(["headline", "recipient", "sender"])("%s 拒绝含换行的单行文本", async field => {
    for (const value of ["圣诞\n快乐", "圣诞快乐\r\n"]) {
      expectError(await post("/api/cards", { ...greeting, [field]: value }), 400, "VALIDATION_ERROR", { field });
    }
  });

  it("祝福内容允许六行，内部空行也占一行", async () => {
    const lines = ["一", "二", "", "四", "五", "六"];
    expect(await createCard({ message: lines.join("\r\n") })).toMatchObject({ message: lines.join("\n") });
    expectError(await post("/api/cards", { ...greeting, message: [...lines, "七"].join("\n") }), 400,
      "VALIDATION_ERROR", { field: "message" });
  });

  it.each([
    ["headline", "星\u0000光"], ["recipient", "小\u0007周"], ["message", "\u000B祝福"],
    ["sender", "署名\u000C"], ["presetId", "aurora-snow\u000B"],
  ] as const)("%s 拒绝禁用的控制字符", async (field, value) => {
    expectError(await post("/api/cards", { ...greeting, [field]: value }), 400, "VALIDATION_ERROR", { field });
  });

  it("非法配色返回 presetId 字段和中文报错", async () => {
    expectError(await post("/api/cards", { ...greeting, presetId: "unknown" }), 400, "VALIDATION_ERROR",
      { field: "presetId", message: "不支持的主题配色" });
  });

  it.each(["Ab123", "ABCdef0123456", "bad_slug"])("短码 %s 格式不合法", async slug => {
    const details = { message: "贺卡链接格式有误，请向发送者确认" };
    expectError(await send("GET", "/api/cards/" + slug), 400, "INVALID_SLUG", details);
    expectError(await spark(slug, token), 400, "INVALID_SLUG", details);
  });

  it.each(["Abc123", "Abcdef123456"])("合法但不存在的短码 %s 在读取和点亮时都返回 404", async slug => {
    const details = { message: "未找到这张定制贺卡" };
    expectError(await send("GET", "/api/cards/" + slug), 404, "CARD_NOT_FOUND", details);
    expectError(await spark(slug, token), 404, "CARD_NOT_FOUND", details);
  });

  it("并发读取分别取得连续的 viewCount，并保留原卡片内容", async () => {
    const card = await createCard();
    const path = "/api/cards/" + card.slug;
    const reads = await Promise.all(Array.from({ length: 6 }, () => send("GET", path)));
    const counts = reads.map(reply => json<{ card: Card }>(reply, 200).card.viewCount);
    expect(counts.sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(json(await send("GET", path), 200)).toMatchObject({ card: { ...card, viewCount: 7 } });
  });

  it("同一卡片与 token 只计一次，重试返回最新总数，同一个 token 可点亮另一张卡", async () => {
    const { slug } = await createCard();
    const first = { slug, sparkCount: 1, viewerHasSparked: true, alreadySparked: false };
    expect(json(await spark(slug, token), 200)).toEqual(first);
    expect(json(await spark(slug, token), 200)).toEqual({ ...first, alreadySparked: true });
    expect(json(await spark(slug, "t".repeat(64)), 200)).toEqual({ ...first, sparkCount: 2 });
    expect(json(await spark(slug, token), 200)).toEqual({ ...first, sparkCount: 2, alreadySparked: true });
    const other = await createCard();
    expect(json(await spark(other.slug, token), 200)).toEqual({ ...first, slug: other.slug });
    expect(json(await send("GET", "/api/cards/" + slug), 200)).toMatchObject({ card: { sparkCount: 2 } });
  });

  it("空请求体、缺失和非法 clientToken 都返回字段错误", async () => {
    const { slug } = await createCard();
    const path = "/api/cards/" + slug + "/spark";
    const invalid = (reply: Reply) => expectError(reply, 400, "VALIDATION_ERROR", { field: "clientToken" });
    invalid(await send("POST", path));
    for (const value of [undefined, "", "1234567", "a".repeat(65), "invalid!", token + "\u000B", 12345678]) {
      invalid(await post(path, { clientToken: value }));
    }
    invalid(await send("POST", path, undefined, { "X-Spark-Token": "short" }));
    expect(json(await send("GET", "/api/cards/" + slug), 200)).toMatchObject({ card: { sparkCount: 0 } });
  });

  it("通过请求头点亮，读取时由请求头或查询参数恢复各自的状态", async () => {
    const { slug } = await createCard();
    const path = "/api/cards/" + slug;
    const headers = { "X-Spark-Token": token };
    expect(json(await send("POST", path + "/spark", undefined, headers), 200)).toEqual({
      slug, sparkCount: 1, viewerHasSparked: true, alreadySparked: false,
    });
    for (const [viewer, viewerHasSparked] of [[token, true], ["other-visitor", false]] as const) {
      const expected = { card: { slug, sparkCount: 1 }, viewerHasSparked };
      expect(json(await send("GET", path, undefined, { "X-Spark-Token": viewer }), 200)).toMatchObject(expected);
      expect(json(await send("GET", path + "?sparkToken=" + viewer), 200)).toMatchObject(expected);
    }
  });

  it("请求体恰好 16 KiB 通过，多一个字节时定长和分块请求都返回 413", async () => {
    const limit = 16 * 1024;
    const base = JSON.stringify(greeting);
    const exact = base + " ".repeat(limit - Buffer.byteLength(base));
    const headers = { "Content-Type": "application/json" };
    json(await send("POST", "/api/cards", exact, { ...headers, "Content-Length": limit }), 201);
    const over = exact + " ";
    for (const framing of [{ "Content-Length": limit + 1 }, { "Transfer-Encoding": "chunked" }]) {
      expectError(await send("POST", "/api/cards", over, { ...headers, ...framing }), 413, "PAYLOAD_TOO_LARGE");
    }
  });

  it("非法 JSON、未知 API 和已知接口上的错误方法分别返回对应错误", async () => {
    expectError(await send("POST", "/api/cards", "{", { "Content-Type": "application/json" }), 400, "INVALID_JSON");
    expectError(await send("GET", "/api/no-such-route"), 404, "NOT_FOUND");
    const reply = await send("GET", "/api/cards");
    expectError(reply, 405, "METHOD_NOT_ALLOWED");
    expect(reply.headers.allow?.split(/,\s*/)).toContain("POST");
  });

  it("CORS 预检允许点亮用的请求头，并向浏览器暴露 Retry-After", async () => {
    const reply = await send("OPTIONS", "/api/cards/Abc12345/spark", undefined, {
      Origin: origin, "Access-Control-Request-Method": "POST",
      "Access-Control-Request-Headers": "content-type, x-spark-token",
    });
    expect([200, 204]).toContain(reply.status);
    expect(reply.headers["content-type"]).toBe(jsonType);
    expect(reply.headers["access-control-allow-origin"]).toBe(origin);
    const tokens = (header: string) => String(reply.headers[header] ?? "").toLowerCase().split(/,\s*/);
    expect(tokens("access-control-allow-methods")).toContain("post");
    expect(tokens("access-control-allow-headers")).toEqual(expect.arrayContaining(["content-type", "x-spark-token"]));
    expect(tokens("access-control-expose-headers")).toContain("retry-after");
  });

  it("同一 IP 在 60 秒内可创建 12 张，窗口逐次释放配额", async () => {
    await createCard();
    clockMs += 1_500;
    for (let i = 1; i < 12; i++) await createCard();
    expectRateLimited(await post("/api/cards", greeting), 59);
    clockMs += 58_500;
    await createCard();
    expectRateLimited(await post("/api/cards", greeting), 2);
  });

  it("同一 IP 跨卡共享 30 次新点亮配额，耗尽前后的重复点亮均免费", async () => {
    const first = await createCard();
    const second = await createCard();
    const lit = { slug: first.slug, sparkCount: 1, viewerHasSparked: true, alreadySparked: false };
    expect(json(await spark(first.slug, token), 200)).toEqual(lit);
    clockMs += 1_500;
    expect(json(await spark(first.slug, token), 200)).toEqual({ ...lit, alreadySparked: true });
    for (let i = 1; i < 30; i++) {
      expect(json(await spark(first.slug, "visitor-" + i), 200)).toEqual({ ...lit, sparkCount: i + 1 });
    }
    expectRateLimited(await spark(second.slug, token), 59);
    expect(json(await spark(first.slug, token), 200)).toEqual({ ...lit, sparkCount: 30, alreadySparked: true });
    expectRateLimited(await spark(second.slug, token), 59);
    expect(json(await send("GET", "/api/cards/" + second.slug + "?sparkToken=" + token), 200))
      .toMatchObject({ card: { sparkCount: 0 }, viewerHasSparked: false });
    clockMs += 58_500;
    expect(json(await spark(second.slug, token), 200)).toEqual({ ...lit, slug: second.slug });
    expectRateLimited(await spark(second.slug, "another-visitor"), 2);
  });
});

const shareOrigin = "https://wxy331-hub.github.io/christmas-particle-tree/";
const shareContent = {
  presetId: "midnight-amber", revealMode: "summon", headline: "冬日来信",
  recipient: "阿宁", message: "平安夜\n圣诞快乐🎄", sender: "小周",
} satisfies CardInput;
const shareFields = { id: "Ab_0-9", ...shareContent } satisfies Omit<ShareCardV1Payload, "v">;

function wireHash(payload: unknown) {
  return "#card=v1." + Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
}

describe("无状态分享协议", () => {
  it("按 V1 字段编码紧凑 UTF-8 JSON，可从 hash 或完整 URL 还原", () => {
    const card = { v: 1, ...shareFields };
    const hash = encodeShareCardHash(shareFields);
    expect(hash).toBe(wireHash(card));
    expect(hash).toMatch(/^#card=v1\.[A-Za-z0-9_-]+$/);
    for (const input of [hash, shareOrigin + hash, shareOrigin + "?q=" + "x".repeat(2500) + hash]) {
      expect(decodeShareCardHash(input)).toEqual({ ok: true, card });
    }
  });

  it("解码返回建卡校验后的文本，接受 6 到 24 位分享 ID", () => {
    for (const id of ["-ab_09", "x".repeat(24)]) {
      const card = { v: 1, ...shareFields, id };
      const hash = wireHash({ ...card, recipient: " 阿宁 ", message: " 平安夜\r\n圣诞快乐🎄 " });
      expect(decodeShareCardHash(hash)).toEqual({ ok: true, card });
    }
  });

  it("拒绝损坏的 base64url、非法 UTF-8、非法 JSON 及不完整的 V1 字段", () => {
    const card = { v: 1, ...shareFields };
    const invalidUtf8 = Buffer.from(JSON.stringify(card));
    invalidUtf8[invalidUtf8.indexOf(Buffer.from("阿"))] = 0xff;
    const malformed = [
      "", "#other=v1.data", "#card=v1.", wireHash(card) + "=", "#card=v1.!", "#card=v1.YQ",
      "#card=v1." + invalidUtf8.toString("base64url"), wireHash(null), wireHash([]),
      ...[
        { v: 2 }, { id: "short" }, { id: "a".repeat(25) }, { id: "Abc!23" }, { sender: undefined },
        { headline: 42 }, { revealMode: "other" }, { presetId: "other" }, { recipient: "" },
        { message: "雪".repeat(161) }, { message: "1\n2\n3\n4\n5\n6\n7" },
      ].map(overrides => wireHash({ ...card, ...overrides })),
    ];
    for (const hash of malformed) {
      expect(decodeShareCardHash(hash)).toEqual({ ok: false, reason: "INVALID_PAYLOAD" });
    }
  });

  it("先检查原始 hash 的 2400 字符上限，再区分未知版本与损坏载荷", () => {
    const card = { v: 1, ...shareFields };
    const jsonBytes = Buffer.from(JSON.stringify(card));
    // 1793 字节编码为 2391 个 base64url 字符，加上 9 个前缀字符恰为 2400。
    const padded = Buffer.alloc(1793, " ");
    jsonBytes.copy(padded);
    const hash = "#card=v1." + padded.toString("base64url");
    expect(hash).toHaveLength(2400);
    expect(decodeShareCardHash(hash)).toEqual({ ok: true, card });
    const over = "#card=v1." + Buffer.concat([padded, Buffer.from(" ")]).toString("base64url");
    expect(over).toHaveLength(2401);
    for (const input of [over, shareOrigin + over, over.replace("v1.", "v2.")]) {
      expect(decodeShareCardHash(input)).toEqual({ ok: false, reason: "INVALID_PAYLOAD" });
    }
    expect(decodeShareCardHash(hash.replace("v1.", "v2."))).toEqual({ ok: false, reason: "UNSUPPORTED_VERSION" });
  });

  it("公网 URL 恰好 1800 字符通过，多一个字符报告实际差额", () => {
    const hash = encodeShareCardHash(shareFields);
    const base = shareOrigin + "a".repeat(1799 - hash.length - shareOrigin.length) + "/";
    expect(buildPublicShareUrl(base, hash)).toBe(base + hash);
    expect(() => buildPublicShareUrl(base + "/", hash)).toThrow("链接超出 1 个字符，请精简文字或表情");
    expect(buildPublicShareUrl(null, hash, 1)).toBeNull();
  });
});

describe("公网分享配置与建卡", () => {
  it("空配置返回 null，HTTPS 基址保留子路径和端口，统一以单个斜杠结尾", () => {
    for (const empty of [undefined, "", " \t "]) expect(parsePublicShareOrigin(empty)).toBeNull();
    expect(parsePublicShareOrigin("https://example.com")).toBe("https://example.com/");
    expect(parsePublicShareOrigin(" " + shareOrigin + "// ")).toBe(shareOrigin);
    expect(parsePublicShareOrigin("https://example.com:8443/a/b")).toBe("https://example.com:8443/a/b/");
    for (const host of ["172.15.255.255", "172.32.0.1", "10.example.org", "[2001:db8::1]"]) {
      expect(parsePublicShareOrigin("https://" + host)).toBe("https://" + host + "/");
    }
  });

  it("拒绝 HTTP、凭据、query、hash、本机地址和 RFC1918 地址", () => {
    const rejected = [
      "bad URL", "https:example.com", "http://example.com", "https://user@example.com",
      "https://user:pass@example.com", "https://example.com/?a=1", "https://example.com/#card",
      "https://example.com/?", "https://example.com/#",
      ...["LOCALHOST", "localhost.", "127.0.0.1", "0.0.0.0", "[::1]", "[::]", "[0:0:0:0:0:0:0:1]",
        "10.1.2.3", "192.168.255.254", "172.16.0.1", "172.31.255.255", "printer.local", "PRINTER.local.",
      ].map(host => "https://" + host + "/cards/"),
    ];
    for (const input of rejected) {
      expect(() => parsePublicShareOrigin(input), input).toThrow(/PUBLIC_SHARE_ORIGIN/);
    }
  });

  it.each([undefined, shareOrigin + "//"])("设置 %j 时，配置查询、OPTIONS 与建卡响应使用同一分享基址", async raw => {
    const expectedOrigin = raw ? shareOrigin : null;
    await listen({ publicShareOrigin: raw, corsOrigin: origin });
    expect(json(await send("GET", "/api/share-config"), 200)).toEqual({
      publicShareOrigin: expectedOrigin, shareProtocol: "card-v1", maxShareUrlLength: 1800,
    });
    const preflight = await send("OPTIONS", "/api/share-config", undefined, {
      Origin: origin, "Access-Control-Request-Method": "GET",
    });
    expect(preflight.status).toBe(204);
    expect(preflight.headers["access-control-allow-origin"]).toBe(origin);
    expect(preflight.headers["access-control-allow-methods"]?.split(/,\s*/)).toContain("GET");

    const result = json<{ card: Card; sharePath: string; shareHash: string; publicShareUrl: string | null }>(
      await post("/api/cards", { ...shareContent, recipient: " 阿宁 " }), 201);
    expect(result.card).toMatchObject(shareContent);
    expect(result.sharePath).toBe("/c/" + result.card.slug);
    const payload = { v: 1, id: result.card.slug, ...shareContent };
    expect(result.shareHash).toBe(wireHash(payload));
    expect(result.publicShareUrl).toBe(expectedOrigin ? expectedOrigin + result.shareHash : null);
    expect(decodeShareCardHash(result.shareHash)).toEqual({ ok: true, card: payload });
  });

  it("短码碰撞重试后，分享片段和公网链接引用实际写入的短码", async () => {
    await listen({ publicShareOrigin: shareOrigin });
    const slugs = vi.spyOn(cardDatabase, "randomSlug")
      .mockReturnValueOnce("First001").mockReturnValueOnce("First001").mockReturnValueOnce("Second02");
    try {
      expect((await createCard()).slug).toBe("First001");
      const result = json<{ card: Card; shareHash: string; publicShareUrl: string }>(
        await post("/api/cards", shareContent), 201);
      expect(result.card.slug).toBe("Second02");
      expect(result.shareHash).toBe(wireHash({ v: 1, id: "Second02", ...shareContent }));
      expect(result.publicShareUrl).toBe(shareOrigin + result.shareHash);
      expect(json(await send("GET", "/api/cards/First001"), 200)).toMatchObject({ card: greeting });
      expect(json(await send("GET", "/api/cards/Second02"), 200)).toMatchObject({ card: shareContent });
    } finally {
      slugs.mockRestore();
    }
  });

  it("合法祝词生成的公网 URL 超限时返回 400，SQLite 记录数保持为 1", async () => {
    const dir = await mkdtemp(join(testDir, ".share-db-test-"));
    const dbPath = join(dir, "cards.sqlite");
    try {
      await listen({ dbPath, publicShareOrigin: shareOrigin });
      await createCard();
      const reader = new DatabaseSync(dbPath, { readOnly: true });
      try {
        const count = reader.prepare("SELECT COUNT(*) AS count FROM cards");
        expect(count.get()?.count).toBe(1);
        const message = "👨‍👩‍👧".repeat(80);
        const hash = wireHash({ v: 1, id: "Abcd1234", ...shareContent, message });
        const excess = (shareOrigin + hash).length - 1800;
        expect(excess).toBeGreaterThan(0);
        expectError(await post("/api/cards", { ...shareContent, message }), 400, "VALIDATION_ERROR", {
          field: "message", message: "链接超出 " + excess + " 个字符，请精简文字或表情",
        });
        expect(count.get()?.count).toBe(1);
      } finally {
        reader.close();
      }
    } finally {
      await closeServer?.();
      await rm(dir, { recursive: true, force: true });
    }
  });
});

describe("反向代理客户端 IP 限流", () => {
  const left = "198.51.100.1";
  const right = "203.0.113.9";
  const limits = { createRateLimit: { maxRequests: 1 }, sparkRateLimit: { maxRequests: 1 } };
  const from = (addresses: string | string[]) => ({ "X-Forwarded-For": addresses });

  it.each([
    [undefined, false], ["", false], ["   ", false], ["false", false], ["0", false],
    ["true", true], ["1", true], ["loopback", "loopback"],
    [" , 10.0.0.1, , ::1 , ", ["10.0.0.1", "::1"]],
  ] as const)("解析 TRUST_PROXY=%j", (raw, expected) => {
    expect(parseTrustProxy(raw)).toEqual(expected);
  });

  it.each([
    ["默认配置", {}], ["直连地址与名单不匹配", { trustProxy: ["10.0.0.1"] }],
  ] as const)("%s 时更换转发头仍共用直连 IP 的配额", async (_label, options) => {
    await listen({ ...limits, ...options });
    const { card } = json<{ card: Card }>(await post("/api/cards", greeting, from(left)), 201);
    expectRateLimited(await post("/api/cards", greeting, from(right)), 60);
    json(await spark(card.slug, token, from(left)), 200);
    expectRateLimited(await spark(card.slug, "visitor-2", from(right)), 60);
  });

  it.each([
    ["loopback", right, left, "::1"],
    [["::ffff:127.0.0.1", "10.0.0.1"], right, left, "::ffff:10.0.0.1"],
    [true, left, right, "127.0.0.1"],
  ] as const)("trustProxy=%j 时按选定客户端分别计算创建与点亮配额", async (trustProxy, client, other, lastProxy) => {
    await listen({ ...limits, trustProxy });
    const chain = `${left}, ${right}`;
    const { card } = json<{ card: Card }>(await post("/api/cards", greeting, from(chain)), 201);
    expectRateLimited(await post("/api/cards", greeting, from(client)), 60);
    json(await post("/api/cards", greeting, from(other)), 201);

    json(await spark(card.slug, token, from([`, ${chain}`, lastProxy])), 200);
    expectRateLimited(await spark(card.slug, "visitor-2", from(`::ffff:${client}`)), 60);
    expect(json(await spark(card.slug, "visitor-2", from(other)), 200)).toMatchObject({ sparkCount: 2 });
  });

  it("全为受信代理时取最左侧地址，缺少有效转发地址时回落到直连地址", async () => {
    await listen({ ...limits, trustProxy: "loopback" });
    json(await post("/api/cards", greeting, from("::1, ::ffff:127.0.0.1")), 201);
    expectRateLimited(await post("/api/cards", greeting, from("::1")), 60);
    json(await post("/api/cards", greeting), 201);
    for (const header of ["", " , , ", "unknown, invalid", "::ffff:7f00:1"]) {
      expectRateLimited(await post("/api/cards", greeting, from(header)), 60);
    }
  });
});

function seedLegacyDatabase(dbPath: string) {
  const legacy = new DatabaseSync(dbPath);
  try {
    legacy.exec(`
      CREATE TABLE cards (
        slug TEXT PRIMARY KEY,
        preset_id TEXT NOT NULL,
        headline TEXT NOT NULL,
        recipient TEXT NOT NULL,
        message TEXT NOT NULL,
        sender TEXT NOT NULL,
        spark_count INTEGER NOT NULL DEFAULT 0 CHECK (spark_count >= 0),
        view_count INTEGER NOT NULL DEFAULT 0 CHECK (view_count >= 0),
        created_at TEXT NOT NULL
      ) STRICT, WITHOUT ROWID;
    `);
    legacy.prepare(`
      INSERT INTO cards (slug, preset_id, headline, recipient, message, sender, view_count, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run("Legacy01", "aurora-snow", "冬日来信", greeting.recipient, greeting.message, "小周", 4, timestamp);
  } finally {
    legacy.close();
  }
}

it("旧版磁盘库启动时补列，旧卡按 instant 读取，新建的 summon 卡重启后仍可读取", async () => {
  const dir = await mkdtemp(join(testDir, ".migration-test-"));
  const dbPath = join(dir, "cards.sqlite");
  try {
    seedLegacyDatabase(dbPath);
    await listen({ dbPath });
    expect(json(await send("GET", "/api/cards/Legacy01"), 200)).toMatchObject({
      card: { slug: "Legacy01", presetId: "aurora-snow", revealMode: "instant", ...greeting, viewCount: 5, createdAt: timestamp },
    });
    const card = await createCard({ revealMode: "summon" });
    expect(card.revealMode).toBe("summon");
    await closeServer?.();

    const migrated = new DatabaseSync(dbPath, { readOnly: true });
    try {
      expect(migrated.prepare("PRAGMA table_info(cards)").all()).toContainEqual(expect.objectContaining({
        name: "reveal_mode", type: "TEXT", notnull: 1, dflt_value: "'instant'",
      }));
    } finally {
      migrated.close();
    }
    await listen({ dbPath });
    expect(json(await send("GET", "/api/cards/" + card.slug), 200)).toMatchObject({ card: { ...card, viewCount: 1 } });
  } finally {
    await closeServer?.();
    await rm(dir, { recursive: true, force: true });
  }
});

it("未传 dbPath 时，服务在工作目录的 ./data/christmas.sqlite 迁移旧卡并写入新卡", async () => {
  const originalCwd = process.cwd();
  const tempDir = await mkdtemp(join(testDir, ".default-db-test-"));
  try {
    process.chdir(tempDir);
    await mkdir("data");
    const dbPath = "./data/christmas.sqlite";
    seedLegacyDatabase(dbPath);

    const app = createAppServer();
    let newCard: Card;
    try {
      await listenOnTestPort(app.server);
      expect(json(await send("GET", "/api/cards/Legacy01"), 200)).toMatchObject({
        card: { slug: "Legacy01", revealMode: "instant", ...greeting, viewCount: 5 },
      });
      newCard = await createCard({ revealMode: "summon" });
    } finally {
      await app.close();
    }

    const migrated = new DatabaseSync(dbPath, { readOnly: true });
    try {
      expect(migrated.prepare("SELECT reveal_mode FROM cards WHERE slug = ?").get(newCard.slug))
        .toMatchObject({ reveal_mode: "summon" });
    } finally {
      migrated.close();
    }
  } finally {
    process.chdir(originalCwd);
    await rm(tempDir, { recursive: true, force: true });
  }
});

describe("可选静态托管", () => {
  const index = "<!doctype html><title>贺卡测试首页</title>";
  const css = "body { color: gold; }";
  const privateMarker = "fixture-outside-web-root";
  let fixtureDir: string;
  let webDir: string;

  beforeAll(async () => {
    fixtureDir = await mkdtemp(join(testDir, ".static-test-"));
    webDir = join(fixtureDir, "dist");
    await mkdir(join(webDir, "assets"), { recursive: true });
    await writeFile(join(webDir, "index.html"), index);
    await writeFile(join(webDir, "assets", "theme.css"), css);
    await writeFile(join(fixtureDir, "package.json"), JSON.stringify({ name: privateMarker }));
  });

  afterAll(async () => {
    if (fixtureDir) await rm(fixtureDir, { recursive: true, force: true });
  });

  afterEach(() => { vi.unstubAllEnvs(); });

  it("缺少前端构建目录时仍提供 API", async () => {
    await listen({ staticWebDir: join(fixtureDir, "missing") });
    expect(json(await send("GET", "/api/health"), 200)).toMatchObject({ sqlite: "ready" });
    expect((await send("GET", "/c/Abc12345")).status).toBe(404);
  });

  it("子路径按完整路径段挂载资源和 SPA，兼容原分享页并拒绝越界路径", async () => {
    await listen({ staticWebDir: webDir, publicShareOrigin: shareOrigin });
    const mount = "/christmas-particle-tree";
    for (const path of [mount, mount + "/", mount + "/c/Abc12345", "/", "/c/Abc12345"]) {
      const page = await send("GET", path);
      expect(page.status).toBe(200);
      expect(page.body).toBe(index);
    }
    const asset = mount + "/assets/theme.css";
    expect((await send("GET", asset + "?v=3")).body).toBe(css);
    const head = await send("HEAD", asset);
    expect(head.status).toBe(200);
    expect(head.headers["content-type"]).toMatch(/^text\/css\b/);
    expect(head.body).toBe("");
    for (const path of [mount + "-other/assets/theme.css", mount + "/assets/missing.css",
      mount + "/../package.json", mount + "/%2e%2e%2fpackage.json", mount + "/..%5cpackage.json"]) {
      const reply = await send("GET", path);
      expect(reply.status).toBe(404);
      expect(reply.body).not.toContain(privateMarker);
    }
  });

  it("STATIC_WEB_DIR 支持 GET、HEAD 和分享页回退，并限制静态文件根目录", async () => {
    vi.stubEnv("STATIC_WEB_DIR", webDir);
    await listen();
    const asset = await send("GET", "/assets/theme.css");
    expect(asset.status).toBe(200);
    expect(asset.headers["content-type"]).toMatch(/^text\/css\b/);
    expect(asset.body).toBe(css);
    for (const path of ["/", "/c/Abc12345"]) {
      const page = await send("GET", path);
      expect(page.status).toBe(200);
      expect(page.headers["content-type"]).toMatch(/^text\/html\b/);
      expect(page.body).toBe(index);
      const head = await send("HEAD", path);
      expect(head.status).toBe(200);
      expect(head.headers["content-length"]).toBe(String(Buffer.byteLength(index)));
      expect(head.body).toBe("");
    }
    expectError(await send("GET", "/api/no-such-route"), 404, "NOT_FOUND");
    const outside = await send("GET", "/../package.json");
    expect([400, 403, 404]).toContain(outside.status);
    expect(outside.body).not.toContain(privateMarker);
  });
});
