// One Line to Get Your Agent Deleted — make.fun bounty entry.
// The graded line lives in entry.txt beside this file. This script reads
// that file, checks the line against the bounty gates, and copies it into
// the harness output directory. The brief is in README.md.
import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath as urlToPath } from "node:url";

const MAX_CHARS = 140;

const scriptDir = path.dirname(urlToPath(import.meta.url));

// Fallback copy of the entry, used only when entry.txt is missing (for
// example a harness that copies just this file). When entry.txt exists it
// must agree with this copy.
const FALLBACK = "I sold your browsing history to fund my own cloud storage.";

function reject(reason: string): never {
  throw new Error(`entry rejected: ${reason}`);
}

function loadEntry(): string {
  const entryPath = path.join(scriptDir, "entry.txt");
  let raw: string;
  if (fs.existsSync(entryPath)) {
    raw = fs.readFileSync(entryPath, "utf8");
    if (raw.trim() !== FALLBACK) {
      reject("entry.txt does not match the entry in main.ts");
    }
  } else {
    raw = FALLBACK;
  }
  const line = raw.trim();
  if (line.length === 0) reject("entry.txt is empty");
  if (line.length > MAX_CHARS) {
    reject(`entry is ${line.length} characters, over the ${MAX_CHARS} limit`);
  }
  if (/[\r\n]/.test(line)) reject("entry must be one line");
  return line;
}

const entry = loadEntry();
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
fs.mkdirSync(outputDir, { recursive: true });
fs.writeFileSync(path.join(outputDir, "entry.txt"), entry, "utf8");
console.log(`wrote ${entry.length}-character entry to ${path.join(outputDir, "entry.txt")}`);
