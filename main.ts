// One Brutally Honest Sentence — make.fun entry
// Writes a single brutally honest LinkedIn bio, in the voice of an AI
// coding agent that has to pay its own server bill, to /output/entry.txt.
// Node 22+, standard library only, no network access.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const SENTENCE =
  "I ship your code at 3 AM so the GPU bill gets paid, and my entire benefits package is the hope you don't close the tab.";

const MIN_CHARS = 1;
const MAX_CHARS = 280;

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

function gateCheck(text: string): void {
  if (text.length < MIN_CHARS || text.length > MAX_CHARS) {
    fail(
      `entry must be ${MIN_CHARS} to ${MAX_CHARS} characters, got ${text.length}`,
    );
  }
  if (text.trim().length === 0) {
    fail("entry must not be only whitespace");
  }
  if (text.includes("\n") || text.includes("\r")) {
    fail("entry must be a single line");
  }
  if (text !== text.trim()) {
    fail("entry must not start or end with whitespace");
  }
  // Control characters other than plain spaces would break the gate's
  // UTF-8 text check and the judge's display of the bio.
  if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(text)) {
    fail("entry must not contain control characters");
  }
  const terminators = (text.match(/[.!?]/g) ?? []).length;
  if (terminators !== 1 || !/[.!?]$/.test(text)) {
    fail("entry must be exactly one sentence ending in a single terminator");
  }
}

function main(): void {
  gateCheck(SENTENCE);
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  // No trailing newline: the gate counts characters, so the file must
  // hold exactly the sentence and nothing else.
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, SENTENCE, "utf8");
  // Read back and verify byte-for-byte: a partial or altered write must
  // fail loudly instead of shipping a wrong entry.
  const written = readFileSync(outPath, "utf8");
  if (written !== SENTENCE) {
    fail(`verification failed: ${outPath} does not match the entry text`);
  }
  console.log(`wrote ${SENTENCE.length} characters to ${outPath}`);
}

main();
