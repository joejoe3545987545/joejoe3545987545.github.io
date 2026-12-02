#!/usr/bin/env node
/**
 * 零依赖本地预览服务器。
 *   node serve.mjs            → http://127.0.0.1:5173/
 *   PORT=8080 node serve.mjs  → 指定起始端口
 * 端口被占用时自动往后试（最多 10 个）。
 */
import { createServer } from "node:http";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(fileURLToPath(new URL(".", import.meta.url)));
const HOST = "127.0.0.1";
const START_PORT = Number(process.env.PORT ?? 5173);
const MAX_TRIES = 10;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/plain; charset=utf-8",
  ".woff2": "font/woff2",
};

const server = createServer(async (req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { "content-type": "text/plain; charset=utf-8" });
    return res.end("只支持 GET / HEAD\n");
  }

  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  } catch {
    res.writeHead(400, { "content-type": "text/plain; charset=utf-8" });
    return res.end("400 路径编码不合法\n");
  }

  if (pathname.endsWith("/")) pathname += "index.html";

  // 防止跳出站点根目录（../../ 之类）
  const target = resolve(ROOT, "." + pathname);
  if (target !== ROOT && !target.startsWith(ROOT + sep)) {
    res.writeHead(403, { "content-type": "text/plain; charset=utf-8" });
    return res.end("403 越界路径\n");
  }

  let info;
  try {
    info = await stat(target);
  } catch {
    res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    return res.end("404 没有这个文件：" + pathname + "\n");
  }

  if (info.isDirectory()) {
    res.writeHead(301, { location: pathname.replace(/\/?$/, "/") });
    return res.end();
  }

  const ext = pathname.slice(pathname.lastIndexOf(".")).toLowerCase();
  res.writeHead(200, {
    "content-type": MIME[ext] ?? "application/octet-stream",
    "content-length": String(info.size),
    "cache-control": "no-store",
  });
  if (req.method === "HEAD") return res.end();
  createReadStream(target).pipe(res);
});

function listen(port, triesLeft) {
  server.once("error", (err) => {
    if (err.code === "EADDRINUSE" && triesLeft > 1) {
      console.log(`端口 ${port} 被占用，试 ${port + 1}`);
      listen(port + 1, triesLeft - 1);
      return;
    }
    console.error("启动失败：", err.message);
    process.exit(1);
  });
  server.listen(port, HOST, () => {
    console.log(`\n  个人主页预览：http://${HOST}:${port}/\n  目录：${ROOT}\n  按 Ctrl+C 停止\n`);
  });
}

listen(START_PORT, MAX_TRIES);
