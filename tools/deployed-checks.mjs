// Checks a deployed DeliveryOS site against docs/hosting-plan.md section 8.2 (HT-1 to HT-10) and runs
// the official check_partner.mjs in both forms. Saves the raw output with the evidence header.
// Usage: node tools/deployed-checks.mjs --base <https origin> --network <name> --caller <origin> --out <file>
// Exit codes: 0 all passed, 1 a check failed, 2 usage error.
import { spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const arg = (n) => (process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : "");
const BASE = arg("--base").replace(/\/$/, "");
const NETWORK = arg("--network");
const CALLER = arg("--caller");
const OUT = arg("--out");
if (!BASE || !NETWORK || !CALLER || !OUT) { console.log("usage: node tools/deployed-checks.mjs --base <origin> --network <name> --caller <origin> --out <file>"); process.exit(2); }

const AGENT_FILES = ["/agent-manifest.json", `/${NETWORK}.network.json`, "/links.json", "/agent-mcp.json", "/.well-known/nsdeploy.json", "/.well-known/nsdeploy-agent.json"];
const SANDBOX_CSP = "default-src 'none'; script-src blob:; connect-src 'none'; worker-src 'none'";
const results = [];
const raw = [];
const note = (id, name, pass, detail = "") => { results.push({ id, name, pass }); raw.push(`${pass ? "PASS" : "FAIL"} ${id} ${name}${detail ? "\n      " + detail : ""}`); };
const get = async (path, headers = {}, method = "GET") => {
  const r = await fetch(BASE + path, { method, redirect: "manual", headers: { Origin: CALLER, ...headers } });
  const h = Object.fromEntries([...r.headers.entries()].filter(([k]) => /^(access-control|content-type|content-security-policy|x-frame-options|location|referrer-policy|x-content-type-options)/.test(k)));
  const body = method === "GET" ? await r.text() : "";
  return { status: r.status, h, body };
};
const line = (r) => `${r.status} ${JSON.stringify(r.h)}`;

try {
  const root = await get("/");
  note("HT-1", "/ answers 200 with HTML, no login or interstitial", root.status === 200 && /text\/html/.test(root.h["content-type"]) && root.body.includes("SIMULATED DATA"), line(root));
  for (const f of AGENT_FILES) {
    const r = await get(f);
    let json = true; try { JSON.parse(r.body); } catch { json = false; }
    note("HT-2", `${f}: 200, JSON, Access-Control-Allow-Origin: *`, r.status === 200 && /application\/json/.test(r.h["content-type"]) && r.h["access-control-allow-origin"] === "*" && json, line(r));
  }
  for (const f of ["/", "/styles.css", "/js/ui.js", "/data/seed.js", "/shared/clock.js", "/bridge/bridge-actions.js", "/404.html", "/NOTICE.txt", "/favicon.svg"]) {
    const r = await get(f);
    note("HT-3", `${f} carries no Access-Control-Allow-Origin (SEC-17)`, !("access-control-allow-origin" in r.h), line(r));
  }
  const sb = await get("/runtime/sandbox-worker.js");
  note("HT-4", "sandbox-worker.js has exactly the sandbox CSP and no CORS header", sb.status === 200 && sb.h["content-security-policy"] === SANDBOX_CSP && !("access-control-allow-origin" in sb.h), line(sb));
  const br = await get("/bridge/action-bridge.html");
  const br2 = await get(br.h.location || "/bridge/action-bridge");
  note("HT-5", "bridge page: redirects once, then 200, with no X-Frame-Options and no CSP", [200, 308, 301, 307].includes(br.status) && (br.status === 200 || br2.status === 200) && !("x-frame-options" in br2.h) && !("content-security-policy" in br2.h), `${line(br)} -> ${line(br2)}`);
  const nf = await get("/missing-file.json");
  note("HT-6", "a missing .json path answers 404", nf.status === 404, line(nf));
  const wk = await get("/.well-known/nsdeploy.json");
  note("HT-7", "/.well-known/nsdeploy.json is served as JSON", wk.status === 200 && /json/.test(wk.h["content-type"]), line(wk));
  const ua = await get("/agent-manifest.json", { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/130.0 Safari/537.36" });
  note("HT-9", "Node fetch and a browser User-Agent get the same manifest (not blocked by the bot check)", ua.status === 200 && ua.body.includes(NETWORK), line(ua));
  const csp = root.h["content-security-policy"] || "";
  note("HT-10", "the page CSP is on / and has frame-ancestors 'none', script-src 'self' and no unsafe-inline for scripts", /frame-ancestors 'none'/.test(csp) && /script-src 'self'/.test(csp) && !/script-src[^;]*unsafe-inline/.test(csp), csp);
  const onlyRoot = await Promise.all(["/styles.css", "/js/ui.js", "/bridge/action-bridge", "/runtime/index.js"].map(async (f) => [f, (await get(f)).h["content-security-policy"]]));
  note("HT-10b", "the page CSP does not leak onto styles, scripts, the bridge or the runtime", onlyRoot.every(([, v]) => !v || v === SANDBOX_CSP), JSON.stringify(onlyRoot.map(([f, v]) => [f, v ? "has CSP" : "none"])));
} catch (error) {
  note("harness", "ran to completion", false, error instanceof Error ? error.message : String(error));
}

const SKILL = join(ROOT, "reference", "agentic-web", "skills", "agentify-website", "scripts", "check_partner.mjs");
for (const [label, extra] of [["HT-8a with --origin", ["--origin", CALLER]], ["HT-8b with no --origin", []]]) {
  const r = spawnSync(process.execPath, [SKILL, `${BASE}/${NETWORK}`, ...extra], { encoding: "utf8" });
  const tail = (r.stdout + r.stderr).trim().split("\n").filter((l) => /^(OK|ERROR|WARNING)/.test(l));
  note("HT-8", `check_partner.mjs ${label} exits 0`, r.status === 0, tail.join(" | "));
}

const git = (a) => spawnSync("git", ["-C", ROOT, ...a], { encoding: "utf8" }).stdout.trim();
const failed = results.filter((r) => !r.pass).length;
writeFileSync(OUT, [
  `DeliveryOS deployed-site checks (docs/hosting-plan.md section 8.2)`,
  `URL: ${BASE} ; network: ${NETWORK} ; caller origin: ${CALLER}`,
  `time (UTC): ${new Date().toISOString()} ; node ${process.version}`,
  `tested commit: ${git(["rev-parse", "--short", "HEAD"])} ; working tree dirty: ${git(["status", "--porcelain"]) !== ""}`,
  `command: node tools/deployed-checks.mjs --base ${BASE} --network ${NETWORK} --caller ${CALLER}`,
  "", ...raw, "", `${results.length - failed} passed, ${failed} failed`,
].join("\n") + "\n");
console.log(`${results.length - failed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
