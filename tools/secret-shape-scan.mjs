// Scans for key-shaped text and prints counts and file names only, never the matched text.
// Modes:
//   --history       every line added anywhere in the git history (git log -p --all)
//   --dir <folder>  every text file under a folder (for example the staged upload folder)
// Shapes: otk_, sk-or-, sk-, AIza, AQ., ghp_, github_pat_ and a literal "Bearer <24+ characters>".
// It finds shapes only. A key with another shape would not be found.
// Exit code: 0 when nothing matched, 1 when something matched, 2 on a usage error.
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

const PATTERNS = [
  ["otk_", /otk_[A-Za-z0-9]{8,}/],
  ["sk-or-", /sk-or-[A-Za-z0-9_-]{8,}/],
  ["sk-", /\bsk-[A-Za-z0-9_-]{16,}/],
  ["AIza", /AIza[0-9A-Za-z_-]{20,}/],
  ["AQ.", /\bAQ\.[A-Za-z0-9_-]{16,}/],
  ["ghp_", /ghp_[A-Za-z0-9]{20,}/],
  ["github_pat_", /github_pat_[A-Za-z0-9_]{20,}/],
  ["Bearer literal", /Bearer\s+[A-Za-z0-9._-]{24,}/],
];

function scanText(text, file, hits) {
  const lines = text.split("\n");
  lines.forEach((line, i) => {
    for (const [name, re] of PATTERNS) if (re.test(line)) hits.push(`${name} in ${file}:${i + 1}`);
  });
  return lines.length;
}

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

const hits = [];
const header = [];
if (process.argv.includes("--history")) {
  const out = execFileSync("git", ["log", "-p", "--all", "--no-color", "--unified=0"], { maxBuffer: 1024 * 1024 * 1024 }).toString("utf8");
  let file = "";
  let added = 0;
  for (const line of out.split("\n")) {
    if (line.startsWith("+++ b/")) { file = line.slice(6); continue; }
    if (!line.startsWith("+") || line.startsWith("+++")) continue;
    added += 1;
    for (const [name, re] of PATTERNS) if (re.test(line)) hits.push(`${name} in ${file}`);
  }
  const commits = execFileSync("git", ["rev-list", "--count", "--all"]).toString().trim();
  header.push("mode: history (git log -p --all)", `commits scanned: ${commits} ; added lines scanned: ${added}`);
} else if (process.argv.includes("--dir")) {
  const dir = resolve(process.argv[process.argv.indexOf("--dir") + 1] || "");
  let files = 0;
  let lineCount = 0;
  for (const f of walk(dir)) {
    if (/\.(png|jpg|ico|woff2)$/.test(f)) continue;
    files += 1;
    lineCount += scanText(readFileSync(f, "utf8"), f.slice(dir.length + 1).split("\\").join("/"), hits);
  }
  header.push(`mode: folder ${dir}`, `files scanned: ${files} ; lines scanned: ${lineCount}`);
} else {
  console.error("usage: node tools/secret-shape-scan.mjs --history | --dir <folder>");
  process.exit(2);
}

console.log(["secret-shape scan", ...header, `patterns: ${PATTERNS.map((p) => p[0]).join(", ")}`, `matches: ${hits.length}`, ...hits].join("\n"));
process.exit(hits.length === 0 ? 0 : 1);
