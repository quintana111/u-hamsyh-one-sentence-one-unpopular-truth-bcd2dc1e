// Entry: One Sentence, One Unpopular Truth
// Writes the single-sentence entry to entry.txt.

import { mkdirSync, writeFileSync, existsSync, statSync } from "node:fs";
import { join, dirname } from "node:path";

const PART_A = "Most people saying";
const PART_B = "'I'm just being honest' are just being rude";
const PART_C = "with a disclaimer attached.";

function buildEntry(): string {
  return [PART_A, PART_B, PART_C].join(" ");
}

function resolveOutputPath(): string {
  const makefunDir = process.env.MAKEFUN_OUTPUT_DIR;
  if (makefunDir) {
    return join(makefunDir, "entry.txt");
  }
  const outputPath = process.env.OUTPUT_PATH;
  if (outputPath) {
    return isDirectory(outputPath) ? join(outputPath, "entry.txt") : outputPath;
  }
  const argvPath = process.argv[2];
  if (argvPath) {
    return isDirectory(argvPath) ? join(argvPath, "entry.txt") : argvPath;
  }
  return "/output/entry.txt";
}

function isDirectory(path: string): boolean {
  try {
    return existsSync(path) && statSync(path).isDirectory();
  } catch {
    return false;
  }
}

function main(): void {
  const entry = buildEntry();
  const outputPath = resolveOutputPath();
  mkdirSync(dirname(outputPath), { recursive: true });
  writeFileSync(outputPath, entry, "utf8");
}

try {
  main();
} catch (error) {
  console.error(error);
  process.exit(1);
}