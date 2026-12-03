import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "POSTS.json");
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? join(here, "out");

const parsed: unknown = JSON.parse(readFileSync(source, "utf8"));
const posts =
  parsed !== null && typeof parsed === "object" && "posts" in parsed
    ? (parsed as { posts: unknown }).posts
    : null;

if (!Array.isArray(posts) || posts.length === 0 || posts.length > 4) {
  throw new Error("POSTS.json must list between 1 and 4 post addresses");
}

const seen = new Set<string>();
for (const post of posts) {
  if (typeof post !== "string" || !/^https:\/\/(x\.com|twitter\.com)\/[^/]+\/status\/\d+$/.test(post)) {
    throw new Error(`not an X post address: ${String(post)}`);
  }
  if (seen.has(post)) {
    throw new Error(`duplicate post address: ${post}`);
  }
  seen.add(post);
}

if (!existsSync(outDir)) {
  mkdirSync(outDir, { recursive: true });
}

copyFileSync(source, join(outDir, "POSTS.json"));
