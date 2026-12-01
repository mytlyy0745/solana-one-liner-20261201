// solana-one-liner-20261201 — make.fun text entry.
// Reads the one-line entry from entry.txt next to this script,
// checks it against the competition gate (1-200 characters, not only
// whitespace, exactly one line), and writes it to
// $MAKEFUN_OUTPUT_DIR/entry.txt (default /output). Node 22, standard
// library only, deterministic.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_CHARS = 200;
const SOURCE_FILE = "entry.txt";
const OUTPUT_FILE = "entry.txt";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const sourcePath = join(scriptDir, SOURCE_FILE);
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const outPath = join(outDir, OUTPUT_FILE);

function fail(message) {
  console.error(`error: ${message}`);
  process.exit(1);
}

let raw;
try {
  raw = readFileSync(sourcePath, "utf8");
} catch (err) {
  fail(`cannot read ${SOURCE_FILE} next to main.ts: ${err.message}`);
}

const line = raw.trim();

// The shipped file must be exactly one line plus its trailing newline:
// extra blank lines would mean the entry on disk differs from the entry
// the gate measured.
const rawLines = raw.split("\n");
if (rawLines.length > 2 || (rawLines.length === 2 && rawLines[1] !== "")) {
  fail(`${SOURCE_FILE} must hold exactly one line plus a trailing newline.`);
}

// The gate counts characters; use Unicode code points like the scorer.
const length = [...line].length;

if (length === 0) {
  fail(`${SOURCE_FILE} is empty or contains only whitespace.`);
}
if (length > MAX_CHARS) {
  fail(
    `entry is ${length} characters, which is ${length - MAX_CHARS} over ` +
      `the ${MAX_CHARS}-character limit; shorten it.`,
  );
}
if (/[\r\n]/.test(line)) {
  fail("entry must be exactly one line (no line breaks inside it).");
}
if (!/solana/i.test(line)) {
  fail("entry must pitch Solana by name.");
}

mkdirSync(outDir, { recursive: true });
writeFileSync(outPath, line + "\n", "utf8");

// Read the file back and confirm it is byte-identical to what we wrote.
const written = readFileSync(outPath, "utf8");
if (written !== line + "\n") {
  fail("verification failed: output does not match the entry.");
}

console.log(`wrote ${outPath} (${length} characters, 1 line)`);
