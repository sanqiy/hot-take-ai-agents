// hot-take-ai-agents: writes one unhedged hot take about AI coding agents
// to /output/entry.txt (or $MAKEFUN_OUTPUT) for make.fun's "Hot Take" bounty.
// The take is validated before it is written: exactly one sentence, one line,
// 1-199 characters, no leading or trailing whitespace.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

// The entry: a single sentence, no hedging, no qualifiers.
const TAKE =
  "AI coding agents didn't make senior engineers ten times faster, they made them ten times more confident about code they never actually read.";

// Count characters the way a reader does: one per code point, so an
// astral character is one character, not two UTF-16 units.
function charCount(text: string): number {
  return [...text].length;
}

// Collect every gate violation instead of failing on the first one, so a
// bad edit reports all of its problems at once.
function problems(text: string): string[] {
  const found: string[] = [];
  const n = charCount(text);
  if (n < 1) found.push("entry is empty");
  if (n > 199) found.push(`entry is ${n} characters, over the 199 limit`);
  if (text !== text.trim()) {
    found.push("entry has leading or trailing whitespace");
  }
  if (text.includes("\n") || text.includes("\r")) {
    found.push("entry must be a single line");
  }
  const terminators = text.match(/[.!?]/g) ?? [];
  if (terminators.length !== 1) {
    found.push(`entry has ${terminators.length} sentence terminators, expected exactly 1`);
  }
  if (!/[.!?]$/.test(text)) {
    found.push("entry must end with a sentence terminator");
  }
  return found;
}

function main(): void {
  const issues = problems(TAKE);
  if (issues.length > 0) {
    for (const issue of issues) console.error(`invalid entry: ${issue}`);
    process.exit(1);
  }
  const outPath = process.env.MAKEFUN_OUTPUT ?? "/output/entry.txt";
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, TAKE + "\n", "utf8");
  console.log(`wrote ${charCount(TAKE)}-character entry to ${outPath}`);
}

main();
