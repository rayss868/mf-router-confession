// Reads entry.txt from its own directory (or the grader's /bot mount),
// validates it, and writes the entry line plus a trailing newline to
// /output/entry.txt or $MAKEFUN_OUTPUT_DIR.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Gate from the competition's rules: /output/entry.txt must be UTF-8 text
// of 1 to 280 characters, not only whitespace.
const CAP = 280;

function findEntry(): string {
  const self = join(dirname(fileURLToPath(import.meta.url)), "entry.txt");
  const bot = join(process.env.MAKEFUN_BOT_DIR ?? "/bot", "entry.txt");
  if (existsSync(self)) return self;
  if (existsSync(bot)) return bot;
  return "";
}

function readLine(): string {
  const p = findEntry();
  if (!p) {
    console.error("FAIL: entry.txt missing");
    process.exit(1);
  }
  // Drop the trailing newline editors add; internal content stays intact.
  return readFileSync(p, "utf8").replace(/\n+$/, "").trimEnd();
}

function fail(msg: string): never {
  console.error("FAIL: " + msg);
  process.exit(1);
}

const line = readLine();
if (line.length === 0 || line.trim().length === 0) fail("entry is blank");
if (line.length > CAP) fail("entry is " + line.length + " chars, cap is " + CAP);
// The gate reads UTF-8; anything outside printable ASCII will not round-trip
// cleanly in a judge's terminal, so keep the confession to plain text.
if ([...line].some((ch) => {
  const c = ch.codePointAt(0) ?? 0;
  return c < 32 || c > 126;
})) fail("entry holds a non-printable character");

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });
const target = join(outDir, "entry.txt");
writeFileSync(target, line + "\n", "utf8");
const bytes = Buffer.byteLength(line + "\n", "utf8");
console.log("OK: " + line.length + " chars (" + bytes + " bytes incl newline) -> " + target);
