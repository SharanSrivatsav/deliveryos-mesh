// Loads the tagged examples from specs/evidence-contract.md (the shared conformance corpus).
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

/** @returns {{id: string, expect: string, keyword: string | null, policy: string | null, value: any}[]} */
export function loadExamples() {
  const lines = readFileSync(join(ROOT, "specs", "evidence-contract.md"), "utf8").split("\n");
  const out = [];
  for (let i = 0; i < lines.length; i += 1) {
    const m = /^```json example=(\S+) expect=(\S+)(?: keyword=(\S+))?(?: policy=(\S+))?/.exec(lines[i]);
    if (!m) continue;
    let j = i + 1;
    const body = [];
    while (!lines[j].startsWith("```")) {
      body.push(lines[j]);
      j += 1;
    }
    out.push({ id: m[1], expect: m[2], keyword: m[3] || null, policy: m[4] || null, value: JSON.parse(body.join("\n")) });
    i = j;
  }
  return out;
}

/** A deep copy that tests can edit. @param {any} v */
export function copy(v) {
  return JSON.parse(JSON.stringify(v));
}
