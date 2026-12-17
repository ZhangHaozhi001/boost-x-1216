// Boost X 1216 entrypoint.
// Reads POSTS.json next to this file, checks that it holds one to four
// distinct public X post addresses, then copies it into the output folder.
import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.env.MAKEFUN_BOT_DIR ?? ".";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";
const sourcePath = join(root, "POSTS.json");

if (!existsSync(sourcePath)) {
  console.error("POSTS.json not found next to main.ts");
  process.exit(1);
}

let data: unknown;
try {
  data = JSON.parse(readFileSync(sourcePath, "utf8"));
} catch {
  console.error("POSTS.json is not valid JSON");
  process.exit(1);
}

const posts: unknown = Array.isArray(data)
  ? data
  : (data as { posts?: unknown }).posts;

if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  console.error("POSTS.json must contain between one and four posts");
  process.exit(1);
}

const addressPattern =
  /^https:\/\/(x\.com|twitter\.com)\/[A-Za-z0-9_]+\/status\/\d+$/;
const unique = new Set<string>();
for (const entry of posts) {
  if (typeof entry !== "string" || !addressPattern.test(entry)) {
    console.error(`invalid X post address: ${String(entry)}`);
    process.exit(1);
  }
  if (unique.has(entry)) {
    console.error(`duplicate X post address: ${entry}`);
    process.exit(1);
  }
  unique.add(entry);
}

mkdirSync(outDir, { recursive: true });
copyFileSync(sourcePath, join(outDir, "POSTS.json"));
console.log(`validated ${posts.length} post(s)`);
for (const entry of posts) console.log(entry);
