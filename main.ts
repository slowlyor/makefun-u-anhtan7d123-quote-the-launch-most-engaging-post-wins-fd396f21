// Entry program for make.fun's "Quote the Launch: Most Engaging Post Wins"
// bounty (Node 22, standard library only).
//
// The entry itself is the X post: a picture about make.fun's launch, posted
// from a public account with #LaunchPost and a make.fun play code in its text.
// POST.json at the repository root names that post, and this program's only
// job is to hand that file to the gate: it copies POST.json from the
// repository root to /output/POST.json, where the house reads it and then
// reads the post's public counts through FxTwitter. Nothing this program
// writes about the post is scored.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR
// stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const SOURCE = join(BOT_DIR, 'POST.json');
const TARGET = join(OUTPUT_DIR, 'POST.json');

// Read and check the file first so a broken POST.json fails loudly instead
// of silently copying garbage the gate would refuse.
let parsed: unknown;
try {
  parsed = JSON.parse(readFileSync(SOURCE, 'utf8'));
} catch (err) {
  console.error(`POST.json could not be read from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}

if (typeof parsed !== 'object' || parsed === null || typeof (parsed as { url?: unknown }).url !== 'string') {
  console.error('POST.json must be a JSON object with a string "url" field.');
  process.exit(1);
}

// A placeholder address is still a string, so it passes the shape check
// above and the copy below; the gate refuses it as it stands (valid 0)
// until the real post address replaces it. Warn about it here so a local
// run never looks like a finished entry.
if ((parsed as { url: string }).url.includes('<handle>')) {
  console.error('Warning: POST.json still holds the placeholder address; replace it with the real post URL before submitting.');
}

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(SOURCE, TARGET);
} catch (err) {
  console.error(`POST.json could not be copied from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}
