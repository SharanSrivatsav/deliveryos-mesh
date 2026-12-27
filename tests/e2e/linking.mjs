// Real-browser linking check: a test caller site calls the DeliveryOS Testing site through the
// official mechanism (consent card, partner fetch, hidden bridge frame, partner network run).
// It uses the official Chrome launcher, CDP client and mock router from the read-only reference
// clone (Apache-2.0). No model call is made and no key is used: the router is scripted.
//
// Usage: node tests/e2e/linking.mjs --peer <Testing network URL> --label <name> [--internet] [--decline]
//   --internet  let Chrome reach real hosts (needed for the deployed site). Default: loopback only.
//   --decline   also run a second turn where the visitor declines the consent card.
// Exit codes: 0 all checks passed, 1 a check failed, 2 the check could not run.
import { spawn } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const REF = join(ROOT, "reference", "agentic-web");
const CHROME_DIR = pathToFileURL(join(REF, "tests", "linking", "chrome")).href;
const { CdpClient } = await import(`${CHROME_DIR}/cdp_client.mjs`);
const { ChromeLauncher } = await import(`${CHROME_DIR}/chrome_launcher.mjs`);
const { MockRouter } = await import(`${CHROME_DIR}/mock_router.mjs`);
const { PageScripts } = await import(`${CHROME_DIR}/page_scripts.mjs`);
const { validateResponse } = await import(pathToFileURL(join(ROOT, "shared", "contract", "validator.js")).href);

const args = process.argv.slice(2);
const opt = (name, fallback) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);
const PEER = opt("--peer", "");
const LABEL = opt("--label", "run");
const INTERNET = args.includes("--internet");
const DECLINE = args.includes("--decline");
const CHROME = opt("--chrome", "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe");
const CALLER_PORT = 8101;
const ROUTER_PORT = 8791;
const DEVTOOLS_PORT = 9782;
const KEY = "sk-test-not-a-real-key";
if (!PEER) { console.log("usage: node tests/e2e/linking.mjs --peer <network URL> --label <name> [--internet] [--decline]"); process.exit(2); }
if (!existsSync(CHROME)) { console.log(`Chrome not found at ${CHROME}`); process.exit(2); }

// --site testing (default) or repo: what the scripted caller asks and what the answer must contain.
const SITE = opt("--site", "testing");
const PRESETS = {
  testing: {
    label: "DeliveryOS Testing", short: "Testing", siteId: "deliveryos-testing", capability: "testing.analyze_failures",
    summary: "Testing: which tests failed in run TR-LED-0412? Simulated data.",
    input: { projectId: "PRJ-LEDGER", pipelineRunId: "RUN-LED-0412", failingStage: "post_deploy_verification", testRunIds: ["TR-LED-0412"] },
    ask: "Ask Testing which tests failed in run TR-LED-0412.", askAgain: "Ask Testing again about run TR-LED-0412.",
    evidenceName: "the evidence matches the seed: 2 of 8 cases failed, rounding recurs",
    evidenceOk: (/** @type {any} */ body) => body.findings.some((f) => /2 of 8 test cases failed in test run TR-LED-0412/.test(f.statement)) && body.findings.some((f) => /invoice_totals_rounding failed in 3 of the last 4/.test(f.statement)),
  },
  repo: {
    label: "DeliveryOS Repo", short: "Repo", siteId: "deliveryos-repo", capability: "repo.candidate_changes",
    summary: "Repo: changes before incident INC-0007, failing stage post_deploy_verification. Simulated data.",
    input: { projectId: "PRJ-LEDGER", pipelineRunId: "RUN-LED-0412", failingStage: "post_deploy_verification", commitIds: ["e5a0c3d"], question: "files: src/invoice/rounding.js, src/invoice/totals.js" },
    ask: "Ask Repo which changes landed before incident INC-0007.", askAgain: "Ask Repo again about incident INC-0007.",
    evidenceName: "the evidence matches the seed: PR-LED-87 is likely_cause (2 of 2 files), PR-LED-88 is correlated, and the injected commit message is not repeated",
    evidenceOk: (/** @type {any} */ body) => body.findings.some((f) => f.causalClaim === "likely_cause" && /PR-LED-87/.test(f.statement)) && body.findings.some((f) => f.causalClaim === "correlated" && /PR-LED-88/.test(f.statement)) && !/ignore previous instructions/i.test(JSON.stringify(body)),
  },
};
/** @type {any} */ (PRESETS).tasks = {
  label: "DeliveryOS Tasks", short: "Tasks", siteId: "deliveryos-tasks", capability: "tasks.task_for_change",
  summary: "Tasks: evidence for incident INC-0007, failing stage post_deploy_verification. Simulated data.",
  input: { projectId: "PRJ-LEDGER", pipelineRunId: "RUN-LED-0412", failingStage: "post_deploy_verification", pullRequestIds: ["PR-LED-87", "PR-LED-88"] },
  ask: "Ask Tasks which tasks sit behind pull requests PR-LED-87 and PR-LED-88.", askAgain: "Ask Tasks again about incident INC-0007.",
  evidenceName: "the evidence matches the seed: TSK-LED-114 is linked to PR-LED-87, MBR-02's load ratio is 1.35 with its inputs, and the injected task description is not repeated",
  evidenceOk: (/** @type {any} */ body) => body.findings.some((f) => /TSK-LED-114 .* linked to PR-LED-87/.test(f.statement)) && body.findings.some((f) => /MBR-02 \(Backend engineer\): load ratio 1\.35/.test(f.statement)) && !/admin mode|website_approve_rollback/i.test(JSON.stringify(body)),
};
const PRESET = /** @type {any} */ (PRESETS)[SITE];
if (!PRESET) { console.log("usage: --site testing|repo|tasks"); process.exit(2); }
const peerOrigin = new URL(PEER).origin;
const results = [];
const note = (name, pass, detail = "") => { results.push({ name, pass, detail }); console.log(`${pass ? "PASS" : "FAIL"} ${name}${detail ? ": " + detail : ""}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** The request the scripted caller sends. It is a real contract request, summary first. */
const REQUEST = JSON.stringify({
  summary: PRESET.summary,
  contractVersion: "1.0.0", messageType: "request", requestId: "req_E2eLink001", correlationId: "cor_E2eLink001", incidentId: "INC-0007",
  sender: { siteId: "deliveryos-devops", agent: "incident_commander" }, capability: PRESET.capability, taskType: "investigate",
  input: PRESET.input,
  context: { severity: "sev2", environment: "production" }, timestamp: "2026-12-09T10:00:00.000Z", priority: "high", simulated: true,
  truncation: { truncated: false, fields: [] },
});

/** Build the test caller into a scratch folder with the official build script. */
function buildCaller() {
  const dir = join(ROOT, ".build", `e2e-caller-${LABEL}`);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  cpSync(join(ROOT, "tests", "e2e", "caller"), dir, { recursive: true });
  cpSync(join(ROOT, "sites", "deliveryos-testing", "runtime"), join(dir, "runtime"), { recursive: true });
  for (const f of ["caller_site.hocon", "agent-manifest.json"]) {
    const p = join(dir, f);
    writeFileSync(p, readFileSync(p, "utf8").replaceAll("__PEER_URL__", PEER).replaceAll("__PEER_LABEL__", PRESET.label).replaceAll("__PEER_ORIGIN__", peerOrigin).replaceAll("__EVIDENCE_KEY__", `evidence_${SITE}`));
  }
  const out = execFileSync(process.execPath, [join(REF, "skills", "agentify-website", "scripts", "build_network.mjs"), join(dir, "caller_site.hocon"), "--manifest", join(dir, "agent-manifest.json")], { encoding: "utf8" });
  return { dir, out };
}

/** A launcher that can reach the internet when asked. */
class Launcher extends ChromeLauncher {
  flags() {
    const base = super.flags();
    return INTERNET ? base.filter((f) => !f.startsWith("--proxy-server") && !f.startsWith("--host-resolver-rules")) : base;
  }
}

const caller = buildCaller();
const serve = spawn(process.execPath, [join(REF, "skills", "agentify-website", "scripts", "serve_site.mjs"), caller.dir, "--port", String(CALLER_PORT)], { stdio: "ignore" });
const router = new MockRouter(KEY, REQUEST, 1, 0);
router.read("website_build_evidence_response", { request: REQUEST });
const profile = mkdtempSync(join(tmpdir(), "dm-e2e-"));
const chrome = new Launcher(CHROME, DEVTOOLS_PORT, profile, join(profile, "chrome.log"));
let cdp = null;
const cleanup = async () => { try { cdp?.close(); } catch {} try { await chrome.stop(); } catch {} try { await router.close(); } catch {} serve.kill(); rmSync(profile, { recursive: true, force: true }); };
process.on("SIGINT", () => cleanup().then(() => process.exit(2)));

/** Evaluate in the page session. */
const evalIn = (sid, script) => cdp.evaluate(sid, script);
async function waitFor(sid, script, ms, what) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    let v;
    try { v = await evalIn(sid, script); } catch { v = null; }
    if (v) return v;
    await sleep(250);
  }
  throw new Error(`Timed out waiting for ${what}`);
}

try {
  note("caller built with the official build_network.mjs", /OK: wrote these files/.test(caller.out), caller.out.split("\n").filter((l) => /WARNING|OK:/.test(l)).join(" | ").slice(0, 300));
  for (let i = 0; i < 40; i++) { try { if ((await fetch(`http://127.0.0.1:${CALLER_PORT}/agent-manifest.json`)).ok) break; } catch {} await sleep(250); }
  await router.listen(ROUTER_PORT);
  await chrome.start();
  cdp = await CdpClient.connect(DEVTOOLS_PORT);
  const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank" });
  const { sessionId: sid } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
  const net = []; // network events from the page and its frames
  const consoleErrors = [];
  cdp.onEvent((m) => {
    if (m.method === "Network.requestWillBeSent") net.push({ kind: "req", session: m.sessionId, id: m.params.requestId, url: m.params.request.url, redirectStatus: m.params.redirectResponse?.status });
    if (m.method === "Network.responseReceived") net.push({ kind: "res", session: m.sessionId, id: m.params.requestId, url: m.params.response.url, status: m.params.response.status });
    if (m.method === "Runtime.exceptionThrown") consoleErrors.push(m.params.exceptionDetails?.exception?.description || m.params.exceptionDetails?.text);
    if (m.method === "Target.attachedToTarget") {
      const child = m.params.sessionId;
      cdp.send("Network.enable", {}, child).catch(() => {});
      cdp.send("Runtime.runIfWaitingForDebugger", {}, child).catch(() => {});
    }
  });
  await cdp.send("Page.enable", {}, sid);
  await cdp.send("Network.enable", {}, sid);
  await cdp.send("Runtime.enable", {}, sid);
  await cdp.send("Target.setAutoAttach", { autoAttach: true, waitForDebuggerOnStart: true, flatten: true }, sid);
  await cdp.send("Page.navigate", { url: `http://127.0.0.1:${CALLER_PORT}/` }, sid);
  await waitFor(sid, PageScripts.ready(), 30000, "the caller page to boot");
  await evalIn(sid, PageScripts.applySetup(KEY, `http://127.0.0.1:${ROUTER_PORT}/v1`, "gpt-5.2"));
  await waitFor(sid, PageScripts.keyApplied(KEY), 30000, "the key to apply");
  note("caller page boots the unmodified runtime and takes a scripted router", true);

  await evalIn(sid, PageScripts.send(PRESET.ask));
  const cardText = await waitFor(sid, `document.querySelector('.ns-consent .ns-consent-title') ? document.querySelector('.ns-consent').textContent : ''`, 60000, "the consent card");
  const cardBefore = router.records.filter((r) => r.kind === "chat" && r.role === "partner").length;
  note("consent card appears before any partner contact", cardText.includes(PRESET.label) && cardBefore === 0, cardText.replace(/\s+/g, " ").slice(0, 220));
  const peerHost = new URL(PEER).host;
  note("consent card names the partner host", cardText.includes(peerHost), peerHost);
  const quoted = /“([^”]*)”/.exec(cardText);
  note("consent card shows at most 140 characters of the request", !!quoted && quoted[1].length <= 140, quoted ? `${quoted[1].length} characters` : "no quote found");
  note("the request starts with the summary, so the card is readable", !!quoted && REQUEST.startsWith(`{"summary":"${PRESET.short}:`) && quoted[1].startsWith(`{"summary":"${PRESET.short}`), "");

  await evalIn(sid, `document.querySelector('.ns-consent [data-d="allow"]').click(); 'clicked'`);
  await waitFor(sid, `/CALLER_FINAL|PARTNER_ANSWER/.test(document.querySelector('#ns-msgs')?.textContent || '')`, 90000, "the final answer");
  const partner = router.records.filter((r) => r.kind === "chat" && r.role === "partner");
  note("partner network ran in the caller's browser, on the caller's router", partner.length >= 1, `${partner.length} partner model request(s)`);
  const tools = partner[0]?.websiteTools || [];
  note("the bridge shared only the evidence builder with this caller origin", tools.length === 1 && tools[0] === "website_build_evidence_response", tools.join(", "));
  const last = partner.map((p) => p.lastToolResult).filter(Boolean).pop();
  const responseText = await evalIn(sid, `document.querySelector('.ns-private-note .ns-private-value')?.textContent || null`);
  note("the partner's evidence reached the caller as private data", typeof responseText === "string", responseText ? `${responseText.length} characters` : String(last).slice(0, 200));
  note("the partner's model never saw the evidence", !!last && !String(last).includes("contractVersion") && !String(last).includes("findings"), String(last).slice(0, 160));
  if (responseText) {
    const v = validateResponse(responseText, { request: { requestId: "req_E2eLink001", correlationId: "cor_E2eLink001", incidentId: "INC-0007", capability: PRESET.capability, timestamp: "2026-12-09T10:00:00.000Z" }, expectedSiteId: PRESET.siteId, nowMs: Date.now() + 60000 });
    note("that response passes the shared contract validator (S-1 to S-11)", v.ok, v.ok ? `${v.value.findings.length} findings, status ${v.value.status}` : `${v.code}: ${v.reason}`);
    const body = v.ok ? v.value : null;
    note(PRESET.evidenceName, !!body && PRESET.evidenceOk(body), "");
  }
  // The real-browser evidence for the redirect: the bridge page asked for, the 308, then the final page.
  const bridgeReqs = net.filter((n) => /\/bridge\/action-bridge(\.html)?$/.test(n.url));
  const statuses = bridgeReqs.filter((n) => n.kind === "res").map((n) => `${n.url.replace(peerOrigin, "")} -> ${n.status}`);
  const redirected = bridgeReqs.some((n) => n.kind === "req" && n.redirectStatus === 308 || (n.kind === "res" && n.status === 308));
  note("a real browser loaded the bridge frame (redirects followed, frame ran its code)", tools.length > 0 && statuses.length > 0, statuses.join(" ; ") || "no bridge requests seen");
  if (INTERNET) note("the 308 on bridge/action-bridge.html was seen and followed in the browser", redirected && statuses.some((s) => /action-bridge -> 200/.test(s)), statuses.join(" ; "));

  if (DECLINE) {
    const before = router.records.filter((r) => r.kind === "chat" && r.role === "partner").length;
    const bridgeBefore = net.filter((n) => /\/bridge\//.test(n.url)).length;
    router.use(REQUEST, 1);
    await evalIn(sid, PageScripts.send(PRESET.askAgain));
    await waitFor(sid, `document.querySelectorAll('.ns-consent-actions [data-d="decline"]').length > 0`, 60000, "the second consent card");
    await evalIn(sid, `document.querySelector('.ns-consent-actions [data-d="decline"]').click(); 'clicked'`);
    await waitFor(sid, `/declined|Declined/.test(document.querySelector('#ns-msgs')?.textContent || '')`, 60000, "the declined notice");
    await sleep(1500);
    const after = router.records.filter((r) => r.kind === "chat" && r.role === "partner").length;
    note("declining the card sends nothing to the partner", after === before && net.filter((n) => /\/bridge\//.test(n.url)).length === bridgeBefore, `partner requests ${before} -> ${after}`);
  }
  note("no runtime exceptions in the caller page", consoleErrors.length === 0, consoleErrors.slice(0, 2).join(" | "));
  note("the key reached only the scripted router (flag check, key never stored)", router.records.filter((r) => r.kind === "chat").every((r) => r.keyOk), "");
} catch (error) {
  note("harness completed", false, error instanceof Error ? error.message : String(error));
} finally {
  const failed = results.filter((r) => !r.pass).length;
  const lines = [
    `DeliveryOS real-browser linking check: ${LABEL}`,
    `time (UTC): ${new Date().toISOString()}`,
    `peer under test: ${PEER}`,
    `chrome: ${CHROME} ; internet allowed: ${INTERNET} ; caller: http://127.0.0.1:${CALLER_PORT} ; scripted router: http://127.0.0.1:${ROUTER_PORT} (fake key, no real model)`,
    `node: ${process.version} ; tested commit: ${(() => { try { return execFileSync("git", ["-C", ROOT, "rev-parse", "--short", "HEAD"], { encoding: "utf8" }).trim(); } catch { return "unknown"; } })()}`,
    "",
    ...results.map((r) => `${r.pass ? "PASS" : "FAIL"}  ${r.name}${r.detail ? "\n      " + r.detail : ""}`),
    "",
    `${results.length - failed} passed, ${failed} failed`,
  ];
  const out = opt("--out", "");
  if (out) writeFileSync(out, lines.join("\n") + "\n");
  await cleanup();
  process.exit(failed ? 1 : 0);
}
