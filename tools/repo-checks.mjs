// Repository checks (SEC-02, SEC-22, SEC-28, D-3, D-11, TOOL-1). Zero dependencies, Node built-ins only.
// Usage: node tools/repo-checks.mjs [--staged] [--only <name>]
//   --staged  scan only the added lines of `git diff --cached` for secrets (use before a commit)
//   --only    run one check: banned-apis, private-channels, secrets, placeholders, third-party, python, manifest, ts-check
// Exit codes: 0 clean, 1 findings, 2 usage or environment error.
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const staged = process.argv.includes("--staged");
const only = process.argv.includes("--only") ? process.argv[process.argv.indexOf("--only") + 1] : null;
const findings = [];
/** @param {string} check @param {string} where @param {string} what */
const report = (check, where, what) => findings.push(`${check}: ${where}: ${what}`);

/** All files under a folder, skipping folders that are never ours. @param {string} dir @returns {string[]} */
function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    if (["node_modules", ".git", "reference", ".build", ".wrangler"].includes(name)) continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}
const rel = (/** @type {string} */ p) => relative(ROOT, p).replaceAll("\\", "/");
const all = existsSync(ROOT) ? walk(ROOT).map(rel) : [];
const inSites = (/** @type {string} */ f) => f.startsWith("sites/") || f.startsWith("shared/");
const isRuntime = (/** @type {string} */ f) => /^sites\/[^/]+\/runtime\//.test(f);
const isTest = (/** @type {string} */ f) => /\/tests\//.test(f);
/** Source we wrote and ship: sites and shared, not the runtime, not tests. */
const ours = all.filter((f) => inSites(f) && !isRuntime(f) && !isTest(f) && /\.(js|mjs|html|css|json|hocon)$/.test(f));
const text = (/** @type {string} */ f) => readFileSync(join(ROOT, f), "utf8");
const generated = (/** @type {string} */ f) => /\.network\.json$|\/bridge\/agent-manifest\.json$|agent-mcp\.json$|\.well-known\/|\/seed\.js$|contract\/schema\.js$|\/bridge\/action-bridge\.html$/.test(f);

const BANNED = [/\.innerHTML\b/, /\.outerHTML\b/, /insertAdjacentHTML/, /document\.write(ln)?\s*\(/, /\beval\s*\(/, /new\s+Function\s*\(/, /setTimeout\s*\(\s*["'`]/, /setInterval\s*\(\s*["'`]/, /javascript:/i];
function bannedApis() {
  for (const f of ours.filter((x) => /\.(js|mjs|html)$/.test(x))) {
    const lines = text(f).split("\n");
    lines.forEach((l, i) => { for (const re of BANNED) if (re.test(l)) report("banned-apis", `${f}:${i + 1}`, `matches ${re}`); });
  }
}

// Built from fragments so that this file does not contain the literal text it searches for.
const SECRET = new RegExp([
  "otk_[A-Za-z0-9_]{20,}", "sk-or-[A-Za-z0-9_-]{10,}", "sk-[A-Za-z0-9]{32,}", "AIza[0-9A-Za-z_-]{30,}", "AQ\\.[A-Za-z0-9_-]{20,}",
  "ghp_[A-Za-z0-9]{30,}", "github_pat_[A-Za-z0-9_]{20,}", "Bea" + "rer [A-Za-z0-9._-]{20,}", "PRIVATE" + " KEY",
].join("|"));
function secrets() {
  if (staged) {
    const diff = execFileSync("git", ["-C", ROOT, "diff", "--cached", "-U0"], { encoding: "utf8", maxBuffer: 256 * 1024 * 1024 });
    let file = "";
    for (const l of diff.split("\n")) {
      if (l.startsWith("+++ b/")) file = l.slice(6);
      else if (l.startsWith("+") && !l.startsWith("+++") && SECRET.test(l)) report("secrets", file, "an added line matches a key shape");
    }
    return;
  }
  for (const f of all.filter((x) => !/\.(png|jpg|ico|woff2|gz|zip)$/.test(x) && !/^sites\/[^/]+\/runtime\/generated\//.test(x))) {
    if (statSync(join(ROOT, f)).size > 3 * 1024 * 1024) continue;
    text(f).split("\n").forEach((l, i) => { if (SECRET.test(l)) report("secrets", `${f}:${i + 1}`, "matches a key shape"); });
  }
}

function placeholders() {
  for (const f of ours.filter((x) => /\.(js|mjs|html|css|hocon)$/.test(x) && !generated(x))) {
    text(f).split("\n").forEach((l, i) => { if (/\b(TODO|FIXME|XXX)\b|lorem ipsum/i.test(l)) report("placeholders", `${f}:${i + 1}`, "placeholder text"); });
  }
}

function thirdParty() {
  for (const f of ours.filter((x) => /\.(js|mjs|html)$/.test(x) && !generated(x))) {
    text(f).split("\n").forEach((l, i) => {
      if (/<script[^>]+src=["']https?:/i.test(l) || /\bfrom\s+["']https?:/.test(l) || /\bimport\s*\(\s*["']https?:/.test(l) || /<link[^>]+href=["']https?:[^>]*stylesheet/i.test(l)) report("third-party", `${f}:${i + 1}`, "loads code or style from another origin");
    });
  }
}

function python() {
  for (const f of all) if (f.startsWith("sites/") && f.endsWith(".py")) report("python", f, "Python under sites/ (decision TOOL-1)");
}

function manifests() {
  for (const f of all.filter((x) => /^sites\/[^/]+\/agent-manifest\.json$/.test(x))) {
    const m = JSON.parse(text(f));
    for (const o of m.allowed_peers || []) if (!/^https?:\/\/[A-Za-z0-9.\-[\]:]+$/.test(o)) report("manifest", f, `allowed_peers entry "${o}" is not an origin`);
    if (m.actions && m.actions.bridge !== "./bridge/action-bridge.html") report("manifest", f, "actions.bridge is missing or wrong");
    if (m.agent_mcp?.available !== false) report("manifest", f, "agent_mcp.available must be false");
    if (m.deployment?.mode !== "static") report("manifest", f, 'deployment.mode must be "static"');
    if (m.peer_policy?.mode !== "closed") report("manifest", f, 'peer_policy.mode must be "closed"');
    const dir = dirname(f);
    for (const g of all.filter((x) => x.startsWith(dir + "/") && /\.(json|hocon|html|js)$/.test(x) && !isRuntime(x) && !isTest(x))) if (/webmcp/i.test(text(g))) report("manifest", g, "mentions WebMCP (we make no WebMCP claim)");
  }
}

/** Files adapted from the official skill templates keep the template's untyped code (deviation from D-11, recorded in docs/decisions.md as D-11a). */
const TEMPLATE_DERIVED = /^sites\/[^/]+\/site\.js$/;

function tsCheck() {
  for (const f of ours.filter((x) => /\.js$/.test(x) && !generated(x) && !TEMPLATE_DERIVED.test(x))) {
    const head = text(f).split("\n").slice(0, 3).join("\n");
    if (!/@ts-check/.test(head) && !/GENERATED/.test(head)) report("ts-check", f, "no // @ts-check in the first 3 lines (decision D-11)");
  }
}

/** Peer stubs live only in tests/ and must never be reachable from a deployed bundle (AC-devops-site-14.2). */
function stubs() {
  for (const f of all.filter((x) => x.startsWith("sites/") && !isRuntime(x) && !isTest(x))) {
    if (/stub/i.test(f)) report("stubs", f, "a stub file sits in a site bundle");
    if (/\.(js|mjs|html)$/.test(f) && /tests\/stubs|TEMPORARY PEER STUB/.test(text(f))) report("stubs", f, "a site file refers to peer stubs");
  }
}

/** AC-xsi-2.4: sites talk to each other through the runtime only. No postMessage, and no fetch of a peer's data files. */
function privateChannels() {
  for (const f of ours.filter((x) => x.startsWith("sites/") && /\.(js|mjs|html)$/.test(x) && !generated(x) && !x.includes("/tests/"))) {
    text(f).split("\n").forEach((l, i) => {
      if (/\bpostMessage\s*\(/.test(l) || /https:\/\/deliveryos-[a-z]+\.pages\.dev\/data\//.test(l)) report("private-channels", `${f}:${i + 1}`, "private cross-site channel");
    });
  }
}

const checks = { "private-channels": privateChannels, "banned-apis": bannedApis, secrets, placeholders, "third-party": thirdParty, python, manifest: manifests, "ts-check": tsCheck, stubs };
if (only && !checks[/** @type {keyof typeof checks} */ (only)]) { console.log(`unknown check "${only}"`); process.exit(2); }
for (const [name, fn] of Object.entries(checks)) if (!only || only === name) fn();
if (findings.length) {
  console.log(findings.join("\n"));
  console.log(`${findings.length} finding(s).`);
  process.exit(1);
}
console.log(`repo checks clean (${only || "all"}${staged ? ", staged diff" : ""}): scanned ${ours.length} source files of ours, ${all.length} files in total.`);
