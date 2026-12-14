/* =====================================================================
   SONUS — минимальный статический сервер для публикации.
   Нужен только хостингу (VibeCode): отдаёт файлы каталога как есть.
   Для локального просмотра достаточно открыть index.html напрямую.
   Зависимостей нет — только node: стандартная библиотека.
   ===================================================================== */
"use strict";

var http = require("node:http");
var fs = require("node:fs");
var path = require("node:path");

var ROOT = __dirname;
var PORT = Number(process.env.PORT) || 3000;

var TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/plain; charset=utf-8"
};

function send(res, status, body, type) {
  res.writeHead(status, {
    "Content-Type": type || "text/plain; charset=utf-8",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "SAMEORIGIN",
    "Referrer-Policy": "no-referrer",
    "Cache-Control": "no-cache"
  });
  res.end(body);
}

/* Политика для статической страницы: скрипты и стили только свои,
   изображения — свои и data: (favicon и шум-текстура в CSS). */
var CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'self'"
].join("; ");

var server = http.createServer(function (req, res) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    send(res, 405, "Method Not Allowed");
    return;
  }

  var urlPath;
  try {
    urlPath = decodeURIComponent((req.url || "/").split("?")[0].split("#")[0]);
  } catch (error) {
    send(res, 400, "Bad Request");
    return;
  }

  if (urlPath === "/" || urlPath === "") urlPath = "/index.html";
  if (urlPath === "/health") {
    send(res, 200, JSON.stringify({ ok: true }), "application/json; charset=utf-8");
    return;
  }

  var filePath = path.normalize(path.join(ROOT, urlPath));

  /* защита от выхода за пределы каталога приложения */
  if (filePath !== ROOT && filePath.indexOf(ROOT + path.sep) !== 0) {
    send(res, 403, "Forbidden");
    return;
  }

  fs.stat(filePath, function (statError, stats) {
    if (statError || !stats.isFile()) {
      send(res, 404, "Not Found");
      return;
    }

    var type = TYPES[path.extname(filePath).toLowerCase()] || "application/octet-stream";
    res.writeHead(200, {
      "Content-Type": type,
      "Content-Length": stats.size,
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "SAMEORIGIN",
      "Referrer-Policy": "no-referrer",
      "Content-Security-Policy": CSP,
      "Cache-Control": "no-cache"
    });

    if (req.method === "HEAD") {
      res.end();
      return;
    }

    var stream = fs.createReadStream(filePath);
    stream.on("error", function () {
      res.destroy();
    });
    stream.pipe(res);
  });
});

server.listen(PORT, function () {
  console.log("SONUS: http://localhost:" + PORT);
});
