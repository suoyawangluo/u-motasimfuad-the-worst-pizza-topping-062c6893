// The Worst Pizza Topping — one-line pitch entry.
// Writes a single funny line (1-200 characters) pitching a terrible
// pizza topping to $MAKEFUN_OUTPUT_DIR/entry.txt.
// Deterministic: same output on every run, no network, no randomness.

import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";

// The entry, built from named parts so the pitch reads as one sales line:
// a wet-sock pizza, a soggy crust that needs the cheese as a prop, and a
// last beat that makes every bite taste like laundry day.
const PARTS = {
  hook: "Try our new wet-sock pizza:",
  setup: "the crust stays soggy so the cheese has something to hold on to,",
  punchline: "and every bite tastes like laundry day.",
} as const;

function buildEntry(): string {
  return `${PARTS.hook} ${PARTS.setup} ${PARTS.punchline}`;
}

type GateReport = { chars: number; lines: number; ok: boolean };

function validateEntry(entry: string): GateReport {
  const chars = [...entry].length;
  const lines = entry.split("\n").length;
  const ok =
    chars >= 1 && chars <= 200 && entry.trim().length > 0 && lines === 1;
  return { chars, lines, ok };
}

function verifyWritten(outPath: string): string {
  const written = readFileSync(outPath, "utf8");
  return createHash("sha256").update(written, "utf8").digest("hex");
}

function main(): void {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR;
  if (!outDir) throw new Error("MAKEFUN_OUTPUT_DIR is not set");
  const entry = buildEntry();
  const report = validateEntry(entry);
  if (!report.ok) {
    throw new Error(
      `gate failed: ${report.chars} characters, ${report.lines} lines`,
    );
  }
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, entry, "utf8");
  const sha = verifyWritten(outPath);
  console.log(
    `gate passes: ${report.chars} characters, ${report.lines} line, sha256 ${sha}`,
  );
}

main();
