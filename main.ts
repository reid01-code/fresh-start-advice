// Fresh-start advice, one line, plain words.
// Prints the line to stdout and writes it (plus a trailing newline)
// to $MAKEFUN_OUTPUT_DIR/entry.txt, then verifies the round-trip.

import { writeFileSync, readFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

// The entry: one sentence a person starting over can actually do.
const LINE =
  "Start small today: pick one thing you can finish before lunch, do it, and let that tiny win be the first brick of your new beginning.";

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

// --- Validation: the line must be a single, plain, complete sentence. ---

// 1. Length: between 1 and 280 characters.
if (LINE.length < 1 || LINE.length > 280) {
  fail(`LINE must be 1-280 characters, got ${LINE.length}`);
}

// 2. Ends with a period.
if (!LINE.endsWith(".")) {
  fail("LINE must end with a period");
}

// 3. Single line, no leading/trailing whitespace, no line breaks.
if (LINE !== LINE.trim()) {
  fail("LINE must not have leading or trailing whitespace");
}
if (LINE.includes("\n") || LINE.includes("\r")) {
  fail("LINE must be a single line");
}

// 4. Exactly one sentence: exactly one sentence-ending mark.
const sentenceEnders = LINE.match(/[.!?]/g) ?? [];
if (sentenceEnders.length !== 1) {
  fail(`LINE must be exactly one sentence, found ${sentenceEnders.length} sentence-ending marks`);
}

// 5. Plain words: no numbers, no URLs, no unusual punctuation.
if (/\d/.test(LINE)) {
  fail("LINE must not contain digits");
}
if (/https?:\/\//.test(LINE)) {
  fail("LINE must not contain a URL");
}
if (/[^a-zA-Z0-9 ,:;'\-.!?]/.test(LINE)) {
  fail("LINE contains characters outside the plain-words set");
}

// 6. Content check: the advice must name something doable.
//    It must contain an actionable verb the reader can actually perform.
const ACTION_WORDS = ["pick", "do", "start", "finish", "write", "call", "walk", "choose"];
const lower = LINE.toLowerCase();
if (!ACTION_WORDS.some((word) => lower.includes(word))) {
  fail("LINE must contain an actionable verb the reader can perform");
}

// 7. Immediacy check: the advice must say when to act, so the reader
//    can start right away instead of putting it off.
const TIME_WORDS = ["today", "now", "tonight", "this morning"];
if (!TIME_WORDS.some((word) => lower.includes(word))) {
  fail("LINE must contain a time word so the reader can act right away");
}

// --- Output: write LINE + "\n", read it back, byte-compare. ---

const outDir = process.env.MAKEFUN_OUTPUT_DIR;
if (!outDir) {
  fail("MAKEFUN_OUTPUT_DIR is not set");
}

mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
const payload = LINE + "\n";
writeFileSync(outPath, payload, "utf8");

const roundTrip = readFileSync(outPath, "utf8");
if (roundTrip !== payload) {
  fail("round-trip check failed: entry.txt does not match LINE");
}

console.log(LINE);
