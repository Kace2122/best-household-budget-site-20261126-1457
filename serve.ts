// Tiny static server for local testing only (never part of the graded run).
// Serves app/ at http://localhost:8080 so the site can be opened in a
// desktop browser and at a phone size, exactly as any static host would.
//   node serve.ts [--port 8080]

import { createServer } from "node:http";
import { readFileSync, existsSync, statSync } from "node:fs";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const appRoot = join(repoRoot, "app");

const portArg = process.argv.find((a) => a.startsWith("--port="));
const port = portArg ? Number(portArg.slice("--port=".length)) : 8080;

const types: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
};

const server = createServer((req, res) => {
  const rawPath = decodeURIComponent(new URL(req.url ?? "/", "http://x").pathname);
  const rel = normalize(rawPath === "/" ? "index.html" : rawPath.replace(/^\//, ""));
  const file = join(appRoot, rel);
  if (!file.startsWith(appRoot) || !existsSync(file) || !statSync(file).isFile()) {
    res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    res.end("not found\n");
    return;
  }
  res.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" });
  res.end(readFileSync(file));
});

server.listen(port, () => {
  console.log(`HomeLedger at http://localhost:${port}/`);
});
