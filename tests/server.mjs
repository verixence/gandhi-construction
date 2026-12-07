import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import handler from "../api/index.js";
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png", ".xml": "application/xml", ".txt": "text/plain", ".avif": "image/avif", ".webp": "image/webp", ".json": "application/json" };
const port = +process.env.PORT || 4777;
http.createServer((req, res) => {
  const u = new URL(req.url, "http://x");
  if (u.pathname.startsWith("/api/")) { req.url = `/api/index?r=${u.pathname.slice(5)}&${u.searchParams}`; return handler(req, res); }
  let p = u.pathname === "/" ? "/index.html" : u.pathname === "/admin" ? "/admin/index.html" : u.pathname;
  let f = path.join(root, decodeURIComponent(p));
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = fs.existsSync(f + ".html") ? f + ".html" : path.join(root, "404.html");
  res.setHeader("Content-Type", types[path.extname(f)] || "application/octet-stream");
  if (f.endsWith("404.html") && !p.endsWith("404.html")) res.statusCode = 404;
  fs.createReadStream(f).pipe(res);
}).listen(port, () => console.log("http://localhost:" + port));
