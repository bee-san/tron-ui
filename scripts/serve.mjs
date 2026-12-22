// Serves dist-site at /tron-ui/, as GitHub Pages does. PORT sets the port.

import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import path from "node:path";
import { createGzip } from "node:zlib";

const root = path.resolve(import.meta.dirname, "../dist-site");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".json": "application/json", ".woff2": "font/woff2", ".png": "image/png", ".txt": "text/plain" };

export function serve(port = 0) {
  const server = createServer((req, res) => {
    const url = decodeURIComponent(new URL(req.url ?? "/", "http://x").pathname);
    let file = path.join(root, url.replace(/^\/tron-ui/, ""));
    if (existsSync(file) && statSync(file).isDirectory()) file = path.join(file, "index.html");
    if (!url.startsWith("/tron-ui/") || !file.startsWith(root) || !existsSync(file)) {
      res.writeHead(404).end("Not found");
      return;
    }
    const type = TYPES[path.extname(file)] ?? "application/octet-stream";
    const zip = /text|json|svg/.test(type);
    res.writeHead(200, { "content-type": type, "cache-control": "max-age=600", ...(zip && { "content-encoding": "gzip" }) });
    const body = createReadStream(file);
    if (zip) body.pipe(createGzip()).pipe(res);
    else body.pipe(res);
  });
  return new Promise((done) => server.listen(port, "127.0.0.1", () => done({ url: `http://127.0.0.1:${server.address().port}/tron-ui/`, close: () => server.close() })));
}

if (process.argv[1] === import.meta.filename) console.log((await serve(Number(process.env.PORT) || 4173)).url);
