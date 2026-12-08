// One line of advice for someone starting over — one-line entry.
// Node, standard library only. Validates the line, writes it to
// $MAKEFUN_OUTPUT_DIR/entry.txt, reads it back to prove the bytes match,
// then prints the line.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "Start smaller than your pride wants, keep one small promise to yourself each day, and let the new life arrive one kept promise at a time.";

const MAX_LENGTH = 280;

if (!LINE || LINE.length > MAX_LENGTH) {
  throw new Error(
    `Entry line must be 1-${MAX_LENGTH} characters, got ${LINE.length}.`,
  );
}
if (!LINE.endsWith(".")) {
  throw new Error("Entry line must end with a full stop.");
}
if (LINE.trim() !== LINE || LINE.includes("\n")) {
  throw new Error(
    "Entry line must be a single line with no surrounding whitespace.",
  );
}
if (/\s{2,}/.test(LINE)) {
  throw new Error("Entry line must not contain consecutive whitespace.");
}
const sentences = LINE.split(".").filter((s) => s.trim().length > 0);
if (sentences.length !== 1) {
  throw new Error("Entry line must be a single sentence.");
}
// The advice must be plain and actionable: start small, keep one
// promise a day, let the new life build from kept promises.
const REQUIRED = ["smaller", "promise", "new life"];
for (const piece of REQUIRED) {
  if (!LINE.includes(piece)) {
    throw new Error(`Entry line is missing required content: ${piece}`);
  }
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR;
if (!outDir) {
  throw new Error("MAKEFUN_OUTPUT_DIR is not set.");
}
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, LINE + "\n", "utf8");
const back = readFileSync(outPath, "utf8");
if (back !== LINE + "\n") {
  throw new Error(
    "Read-back mismatch: entry.txt bytes do not match the entry line.",
  );
}
console.log(LINE);
