// Confirms that files which must not be public are NOT served by a deployed site.
// A path passes when the server answers 404 (or any non-200) and the body is not the file.
// Usage: node tools/deployed-absent-check.mjs --base https://deliveryos-devops.pages.dev [--out file]
import { writeFileSync } from "node:fs";

const base = process.argv[process.argv.indexOf("--base") + 1];
const outIdx = process.argv.indexOf("--out");
const out = outIdx >= 0 ? process.argv[outIdx + 1] : null;
if (!base || !base.startsWith("https://")) {
  console.error("usage: node tools/deployed-absent-check.mjs --base https://<host> [--out file]");
  process.exit(2);
}

// Paths that must be absent, and one marker string each file would contain if it were served.
const ABSENT = [
  ["/tests/debug-flow.mjs", "debug"],
  ["/debug-flow.mjs", "debug"],
  ["/tests/domain.test.mjs", "node:test"],
  ["/tests/page.test.mjs", "node:test"],
  ["/tests/helpers.mjs", "export"],
  ["/tests/", ""],
  ["/.wrangler/", ""],
  ["/.wrangler/cache/pages.json", ""],
  ["/.gitkeep", ""],
  ["/.git/config", "[core]"],
  ["/.env", ""],
  ["/package.json", ""],
];

const lines = [
  `Deployed absence check against ${base}`,
  `time (UTC): ${new Date().toISOString()} ; node ${process.version}`,
  `command: node tools/deployed-absent-check.mjs --base ${base}`,
  "",
];
let failed = 0;
for (const [path, marker] of ABSENT) {
  const res = await fetch(base + path, { redirect: "manual", headers: { "user-agent": "deliveryos-absent-check/1" } });
  const type = res.headers.get("content-type") || "";
  const body = (await res.text()).slice(0, 4000);
  // A 404 passes. A 200 passes only if it is the HTML error page, never the file.
  const isFile = res.status === 200 && (marker ? body.includes(marker) : !type.includes("text/html"));
  const ok = res.status !== 200 ? true : !isFile;
  if (!ok) failed += 1;
  lines.push(`${ok ? "PASS" : "FAIL"}  ${String(res.status).padEnd(4)} ${path.padEnd(32)} content-type=${type || "(none)"}`);
}
lines.push("", `${ABSENT.length} paths checked, ${failed} failed`);
const text = lines.join("\n") + "\n";
process.stdout.write(text);
if (out) writeFileSync(out, text);
process.exit(failed === 0 ? 0 : 1);
