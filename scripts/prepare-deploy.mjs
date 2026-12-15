import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createBLAKE3 } from "hash-wasm";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const distDir = path.join(rootDir, "dist");
const args = process.argv.slice(2);
const outIdx = args.indexOf("--out");
const outPath = outIdx !== -1 && args[outIdx + 1]
  ? path.resolve(args[outIdx + 1])
  : path.join(os.tmpdir(), "hoingu-deploy-plan.json");

if (!existsSync(distDir)) {
  throw new Error("dist/ does not exist. Run `npm run build` first.");
}

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".json": "application/json; charset=utf-8"
};

const SPECIAL_FILES = new Set(["_headers", "_redirects", "_routes.json"]);

const allFiles = [];
function walk(dir) {
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) walk(full);
    else allFiles.push(full);
  }
}
walk(distDir);
allFiles.sort();

const hasher = await createBLAKE3();
const manifest = {};
const assets = [];
let headersText = "";

for (const full of allFiles) {
  const rel = path.relative(distDir, full).replace(/\\/g, "/");
  if (SPECIAL_FILES.has(rel)) {
    if (rel === "_headers") headersText = readFileSync(full, "utf8");
    continue;
  }
  const buf = readFileSync(full);
  const ext = path.extname(rel).slice(1);
  const b64 = buf.toString("base64");
  const blake3Key = hasher.init().update(b64).update(ext).digest("hex").slice(0, 32);
  const sha256 = createHash("sha256").update(buf).digest("hex");
  const contentType = MIME[path.extname(rel)] || "application/octet-stream";
  manifest[`/${rel}`] = blake3Key;
  assets.push({
    path: `/${rel}`,
    key: blake3Key,
    sha256,
    bytes: buf.length,
    contentType,
    text: buf.toString("utf8")
  });
}

mkdirSync(path.dirname(outPath), { recursive: true });
writeFileSync(outPath, JSON.stringify({ manifest, headersText, assets }, null, 2), "utf8");

console.log(`Deploy plan written to ${outPath}`);
console.table(assets.map((a) => ({ path: a.path, bytes: a.bytes, blake3: a.key })));
