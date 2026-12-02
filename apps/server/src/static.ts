import { createReadStream, realpathSync, statSync } from "node:fs";
import { realpath, stat } from "node:fs/promises";
import type { ServerResponse } from "node:http";
import { extname, isAbsolute, relative, resolve, sep } from "node:path";
import { pipeline } from "node:stream/promises";

const mime: Record<string, string> = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif",
  ".webp": "image/webp", ".avif": "image/avif", ".ico": "image/x-icon", ".wasm": "application/wasm",
  ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf", ".otf": "font/otf",
  ".mp3": "audio/mpeg", ".ogg": "audio/ogg", ".wav": "audio/wav",
};

function missing(error: unknown): boolean {
  const code = (error as NodeJS.ErrnoException).code;
  return code === "ENOENT" || code === "ENOTDIR";
}

export function findStaticRoot(directory = process.env.STATIC_WEB_DIR ?? resolve(import.meta.dirname, "../../web/dist")) {
  try {
    const root = realpathSync.native(directory);
    return statSync(root).isDirectory() ? root : undefined;
  } catch (error) {
    if (missing(error)) return undefined;
    throw error;
  }
}

export async function serveStatic(
  root: string, rawPath: string, head: boolean, response: ServerResponse, mountPath = "/",
) {
  // 保留请求中的原始路径段，先解码检查，再交给文件系统解析。
  let path: string;
  try {
    path = decodeURIComponent(rawPath);
  } catch {
    return false;
  }
  if (!path.startsWith("/") || path.startsWith("//") || /[\\:\0]/.test(path) || path.split("/").includes("..")) {
    return false;
  }
  const cardRoute = /^\/c\/[^/]+\/?$/;
  let serveCardPage = cardRoute.test(path);
  const mountPrefix = mountPath.replace(/\/+$/, "");
  if (mountPrefix && (rawPath === mountPrefix || rawPath.startsWith(mountPrefix + "/"))) {
    path = path.slice(decodeURIComponent(mountPrefix).length) || "/";
    if (path.startsWith("//")) return false;
    serveCardPage ||= cardRoute.test(path);
  }
  const candidates = [path === "/" ? "/index.html" : path];
  if (serveCardPage) candidates.push("/index.html");

  for (const candidate of candidates) {
    let file: string;
    let size: number;
    try {
      file = await realpath(resolve(root, "." + candidate));
      const fromRoot = relative(root, file);
      if (isAbsolute(fromRoot) || fromRoot === ".." || fromRoot.startsWith(".." + sep)) return false;
      const info = await stat(file);
      if (!info.isFile()) continue;
      size = info.size;
    } catch (error) {
      if (missing(error)) continue;
      throw error;
    }
    response.writeHead(200, {
      "Content-Type": mime[extname(file).toLowerCase()] ?? "application/octet-stream",
      "Content-Length": size,
      "X-Content-Type-Options": "nosniff",
    });
    if (head) response.end();
    else await pipeline(createReadStream(file), response);
    return true;
  }
  return false;
}
