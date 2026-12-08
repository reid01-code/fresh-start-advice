// One line of advice for someone starting over.
// The line is plain, warm, and immediately doable: it names one small
// action the reader can take today, not a grand life plan.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "Start small today: write down one thing you still want, then take the tiniest step toward it before bed.";

// Verbs that turn advice into action. A starting-over line only helps if
// it tells the reader something they can actually do.
const ACTION_WORDS = ["write", "take", "call", "walk", "ask", "begin", "open"];

// Time anchors that pin the advice to right now. "Someday" advice is easy
// to ignore; advice tied to today gets done.
const TIME_ANCHORS = ["today", "tonight", "before bed", "right now", "this week"];

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

function checkLine(line: string): void {
  if (line.length < 1 || line.length > 280) {
    fail(`line must be 1-280 characters, got ${line.length}`);
  }
  if (line !== line.trim()) {
    fail("line must not have leading or trailing whitespace");
  }
  if (line.includes("\n") || line.includes("\r")) {
    fail("line must be a single line");
  }
  if (!line.endsWith(".")) {
    fail("line must end with a period");
  }
  const sentenceEnds = (line.match(/[.!?]/g) ?? []).length;
  if (sentenceEnds !== 1) {
    fail(`line must be exactly one sentence, found ${sentenceEnds} sentence-ending marks`);
  }
  const lower = line.toLowerCase();
  const hasAction = ACTION_WORDS.some((word) => lower.includes(word));
  if (!hasAction) {
    fail("line must contain an actionable verb");
  }
  const hasTimeAnchor = TIME_ANCHORS.some((anchor) => lower.includes(anchor));
  if (!hasTimeAnchor) {
    fail("line must anchor the advice to a concrete time (today, tonight, before bed, ...)");
  }
  if (line.includes("  ")) {
    fail("line must not contain double spaces");
  }
}

checkLine(LINE);

const outputDir = process.env.MAKEFUN_OUTPUT_DIR;
if (!outputDir) {
  fail("MAKEFUN_OUTPUT_DIR is not set");
}

mkdirSync(outputDir, { recursive: true });
const entryPath = join(outputDir, "entry.txt");
writeFileSync(entryPath, LINE + "\n", "utf8");

// Read back and verify byte-for-byte so what we print is what we wrote.
const roundTrip = readFileSync(entryPath, "utf8");
if (roundTrip !== LINE + "\n") {
  fail("round-trip check failed: entry.txt does not match LINE");
}

console.log(LINE);
