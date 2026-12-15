// Compares a site's runtime/ folder with the official skill's runtime at the reference clone's HEAD,
// byte for byte, using the git blobs. A working tree is not used, because its line endings depend
// on each machine's git settings (core.autocrlf).
// Usage: node tools/check-runtime.mjs <site-folder-name> [--write]
//   --write replaces sites/<site>/runtime with the exact blob bytes (use when copying or updating).
// Exit codes: 0 identical, 1 a difference, 2 usage or environment error.
// Decision D-4: the runtime is copied unmodified. Never patch it.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const REF = join(ROOT, "reference", "agentic-web");
const PREFIX = "skills/agentify-website/runtime/";

const site = process.argv[2];
const write = process.argv.includes("--write");
if (!site || site.startsWith("--")) {
  console.log("usage: node tools/check-runtime.mjs <site-folder-name> [--write]");
  process.exit(2);
}
if (!existsSync(join(REF, ".git"))) {
  console.log("The reference clone is missing at reference/agentic-web.");
  process.exit(2);
}

/** @param {string[]} args @returns {Buffer} */
function git(args) {
  return execFileSync("git", ["-C", REF, "-c", "core.autocrlf=false", ...args], { maxBuffer: 256 * 1024 * 1024 });
}

const commit = git(["rev-parse", "HEAD"]).toString().trim();
const names = git(["ls-tree", "-r", "--name-only", commit, "--", PREFIX]).toString().split("\n").filter(Boolean);
const target = join(ROOT, "sites", site, "runtime");

if (write) {
  if (existsSync(target)) rmSync(target, { recursive: true, force: true });
  for (const name of names) {
    const out = join(target, name.slice(PREFIX.length));
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, git(["cat-file", "blob", `${commit}:${name}`]));
  }
  console.log(`wrote ${names.length} files to sites/${site}/runtime from commit ${commit.slice(0, 7)}`);
}

/** @param {string} dir @returns {string[]} */
function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...walk(full).map((p) => `${entry}/${p}`));
    else out.push(entry);
  }
  return out;
}

if (!existsSync(target)) {
  console.log(`sites/${site}/runtime does not exist`);
  process.exit(1);
}
const have = new Set(walk(target));
const want = new Set(names.map((n) => n.slice(PREFIX.length)));
let problems = 0;
for (const rel of want) {
  if (!have.has(rel)) {
    console.log(`MISSING ${rel}`);
    problems += 1;
  } else if (!readFileSync(join(target, rel)).equals(git(["cat-file", "blob", `${commit}:${PREFIX}${rel}`]))) {
    console.log(`DIFFERENT ${rel}`);
    problems += 1;
  }
}
for (const rel of have) {
  if (!want.has(rel)) {
    console.log(`EXTRA ${rel}`);
    problems += 1;
  }
}
console.log(`reference commit ${commit.slice(0, 7)}: ${want.size} files compared, ${problems} problem(s).`);
process.exit(problems ? 1 : 0);
