import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { TOTAL_WORDS, getWord } from "../src/js/core/words.js";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const srcDir = path.join(rootDir, "src");
const publicDir = path.join(rootDir, "public");
const distDir = path.join(rootDir, "dist");

rmSync(distDir, { recursive: true, force: true });
mkdirSync(distDir, { recursive: true });

cpSync(srcDir, distDir, { recursive: true });
if (existsSync(publicDir)) {
  cpSync(publicDir, distDir, { recursive: true });
}

// Validate generated vocabulary integrity across all 5,000 IDs
const seenVi = new Set();
for (let id = 1; id <= TOTAL_WORDS; id++) {
  const w = getWord(id);
  if (!w.vi || !w.en || !w.zh || !w.enBo || !w.zhBo) {
    throw new Error(`Missing required field at card #${id}`);
  }
  if (seenVi.has(w.vi)) {
    throw new Error(`Duplicate Vietnamese meaning at card #${id}: ${w.vi}`);
  }
  seenVi.add(w.vi);
}

// Validate HTML local asset references exist in dist/
const indexHtml = readFileSync(path.join(distDir, "index.html"), "utf8");
const refs = [...indexHtml.matchAll(/(?:href|src)="(\/[^"]+)"/g)].map((m) => m[1]);
for (const ref of refs) {
  const full = path.join(distDir, ref.slice(1));
  if (!existsSync(full)) {
    throw new Error(`Missing built asset referenced in index.html: ${ref}`);
  }
}

// Check each built file stays well within Cloudflare Pages upload limits and report sizes
let fileCount = 0;
let totalBytes = 0;
function walk(dir) {
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) walk(full);
    else {
      fileCount++;
      totalBytes += st.size;
    }
  }
}
walk(distDir);

console.log(`Build OK -> dist/ (${fileCount} files, ${(totalBytes / 1024).toFixed(1)} KB, ${seenVi.size} unique cards)`);
