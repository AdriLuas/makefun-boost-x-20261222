// Entry for make.fun bounty "Boost make.fun's newest posts on X"
// (boost-x-daily-20261222-2000, $100 USDC, 50 places paid).
// Validates POSTS.json: 1-4 public X post URLs, all from one account,
// and writes a deterministic summary to the output directory.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const here = process.env.MAKEFUN_BOT_DIR ?? ".";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? join(here, "out");

const raw = readFileSync(join(here, "POSTS.json"), "utf8");
const data = JSON.parse(raw) as { posts?: unknown };
const posts = data.posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  throw new Error("POSTS.json must list 1 to 4 posts");
}
const pattern = /^https:\/\/x\.com\/([A-Za-z0-9_]+)\/status\/(\d+)$/;
const handles = new Set<string>();
for (const post of posts) {
  if (typeof post !== "string") throw new Error("each post must be a URL string");
  const match = pattern.exec(post.trim());
  if (!match) throw new Error(`not an X post URL: ${post}`);
  handles.add(match[1].toLowerCase());
}
if (handles.size !== 1) throw new Error("all posts must come from one X account");

mkdirSync(outDir, { recursive: true });
const summary = {
  bounty: "boost-x-daily-20261222-2000",
  account: [...handles][0],
  count: posts.length,
  posts,
};
writeFileSync(join(outDir, "POSTS.json"), JSON.stringify(summary, null, 2) + "\n");
console.log(`OK: ${posts.length} post(s) from @${summary.account}`);
