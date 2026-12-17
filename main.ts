// Boost X entry: validate the post list and stage it for grading.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";
const listPath = join(botDir, "POSTS.json");

const parsed = JSON.parse(readFileSync(listPath, "utf8")) as {
  posts?: unknown;
};
const entries = parsed.posts;

if (!Array.isArray(entries) || entries.length === 0 || entries.length > 4) {
  throw new Error("POSTS.json needs one to four post addresses");
}

const seen = new Set<string>();
let account = "";
for (const entry of entries) {
  if (typeof entry !== "string") {
    throw new Error("every post address must be text");
  }
  const match = entry.match(
    /^https:\/\/(?:x\.com|twitter\.com)\/([A-Za-z0-9_]+)\/status\/(\d+)$/,
  );
  if (!match) {
    throw new Error(`bad post address: ${entry}`);
  }
  if (seen.has(entry)) {
    throw new Error(`repeated post address: ${entry}`);
  }
  seen.add(entry);
  const handle = match[1].toLowerCase();
  if (account === "") {
    account = handle;
  } else if (handle !== account) {
    throw new Error("every post must come from the same X account");
  }
}

mkdirSync(outputDir, { recursive: true });
copyFileSync(listPath, join(outputDir, "POSTS.json"));
