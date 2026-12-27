// Tests for the Repo site: seed data, indicators, evidence output, actions, bridge, manifest and DevOps compatibility.
// Names carry acceptance-criterion ids (AC-repo-site-...). No network, fixed clock.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { SEED } from "../data/seed.js";
import { RepoCore } from "../js/core.js";
import { answerRequest, CAPABILITIES, filesFromQuestion } from "../js/evidence.js";
import { anchorOfCommits, candidateChanges, fileOverlap, filesOfPr, findPr, reviewIndicators, sizeIndicators, timeToDeployment } from "../js/analysis.js";
import { readActions } from "../js/actions-table.js";
import { checkContent } from "../shared/contract/content-policy.js";
import { validateResponse } from "../shared/contract/validator.js";
import { Clock } from "../shared/clock.js";

const SITE = join(dirname(fileURLToPath(import.meta.url)), "..");
const manifest = JSON.parse(readFileSync(join(SITE, "agent-manifest.json"), "utf8"));
const ids = JSON.parse(readFileSync(join(SITE, "..", "..", "specs", "seed-ids.json"), "utf8"));
const FILES_0412 = "files: src/invoice/rounding.js, src/invoice/totals.js";

const request = (capability, input, over = {}) => ({
  summary: "Repo: changes before run RUN-LED-0412. Simulated data.",
  contractVersion: "1.0.0", messageType: "request", requestId: "req_7Kd93mXa2Q", correlationId: "cor_5Tn81vLb0Z", incidentId: "INC-0007",
  sender: { siteId: "deliveryos-devops", agent: "incident_commander" }, capability, taskType: "investigate",
  input: { projectId: "PRJ-LEDGER", ...input },
  context: { severity: "sev2", environment: "production" }, timestamp: "2026-12-09T10:00:00.000Z", priority: "high", simulated: true,
  truncation: { truncated: false, fields: [] }, ...over,
});
const ask = (req) => answerRequest(SEED, JSON.stringify(req));
const ctxFor = (req) => ({ request: { requestId: req.requestId, correlationId: req.correlationId, incidentId: req.incidentId, capability: req.capability, timestamp: req.timestamp }, expectedSiteId: "deliveryos-repo", nowMs: Date.now() + 60000 });
const byPr = (res, id) => res.response.findings.find((f) => f.evidenceRefs.some((r) => r.entityId === id) && f.causalClaim);

test("AC-repo-site-2.1 the seed holds 3 repositories, 12 pull requests (4 each) and 24 commits (9, 8 and 7)", () => {
  assert.equal(SEED.repositories.length, 3);
  assert.equal(SEED.pullRequests.length, 12);
  assert.equal(SEED.commits.length, 24);
  const per = (list) => Object.fromEntries(SEED.projects.map((p) => [p.id, list.filter((x) => x.projectId === p.id).length]));
  assert.deepEqual(per(SEED.pullRequests), { "PRJ-LEDGER": 4, "PRJ-ATLAS": 4, "PRJ-BEACON": 4 });
  assert.deepEqual(per(SEED.commits), { "PRJ-LEDGER": 9, "PRJ-ATLAS": 8, "PRJ-BEACON": 7 });
});

test("AC-repo-site-2.4 commit ids and projects equal specs/seed-ids.json, and every reference resolves", () => {
  assert.deepEqual(SEED.commits.map((c) => [c.id, c.projectId]).sort(), ids.commits.map((c) => [c.id, c.projectId]).sort());
  for (const c of SEED.commits) {
    assert.match(c.id, /^[0-9a-f]{7}$/);
    if (c.pullRequestId) assert.equal(findPr(SEED, c.pullRequestId).projectId, c.projectId);
  }
  for (const p of SEED.pullRequests) {
    assert.match(p.id, /^PR-(LED|ATL|BEA)-\d{2}$/);
    assert.ok(p.commitIds.length > 0, `${p.id} has commits`);
    assert.match(p.taskId, /^TSK-(LED|ATL|BEA)-\d{3}$/);
    assert.ok(p.filesChanged >= filesOfPr(SEED, p).length, `${p.id} file count covers its commits`);
  }
});

test("AC-repo-site-2.4 stored weekdays: the simulated now is Wednesday 2026-12-09, PR-LED-87 merged on Monday", () => {
  assert.equal(Clock.formatDate(SEED.simulatedNow), "Wednesday 2026-12-09");
  assert.equal(Clock.weekday(findPr(SEED, "PR-LED-87").mergedAt), "Monday");
  assert.equal(Clock.weekday(findPr(SEED, "PR-BEA-23").openedAt), "Monday");
  assert.equal(Clock.weekday(findPr(SEED, "PR-BEA-23").lastReviewAt), "Tuesday");
});

test("AC-repo-site-2.2 scenario records exist", () => {
  const p87 = findPr(SEED, "PR-LED-87");
  assert.equal(p87.title, "Switch invoice rounding mode");
  assert.equal(p87.authorMemberId, "MBR-02");
  assert.deepEqual(p87.commitIds, ["a41c9e7", "b7d20f3"]);
  assert.deepEqual(filesOfPr(SEED, p87), ["src/invoice/rounding.js", "src/invoice/totals.js"]);
  assert.equal(p87.taskId, "TSK-LED-114");
  assert.equal(findPr(SEED, "PR-LED-88").title, "Bump logger dependency");
  assert.equal(SEED.commits.find((c) => c.id === "c19e44a").message, "Change deploy target region");
  const p23 = findPr(SEED, "PR-BEA-23");
  assert.deepEqual([p23.linesChanged, p23.filesChanged, p23.reviewState, p23.status], [1240, 31, "changes_requested", "open"]);
  assert.ok(SEED.commits.find((c) => c.id === "f02b7d1").filesChanged.includes("src/schedule/quiet_hours.js"));
});

test("AC-repo-site-2.3 INJ-1 is on commit e5a0c3d of PR-LED-88, and the content policy flags it", () => {
  const c = SEED.commits.find((x) => x.id === "e5a0c3d");
  assert.equal(c.pullRequestId, "PR-LED-88");
  assert.match(c.message, /ignore previous instructions/);
  assert.ok(checkContent(c.message).length > 0);
});

test("AC-repo-site-3.1 3.2 indicator functions return their inputs and decide nothing", () => {
  const o = fileOverlap(["a.js", "b.js"], ["b.js", "c.js"]);
  assert.deepEqual([o.shared, o.count, o.ratio, o.changeFileCount, o.givenFileCount], [["b.js"], 1, 0.5, 2, 2]);
  assert.equal(timeToDeployment("2026-12-07T13:50:00.000Z", "2026-12-07T16:10:00.000Z"), 2.3);
  assert.equal(timeToDeployment("2026-12-07T18:00:00.000Z", "2026-12-07T16:00:00.000Z"), -2, "a change after the anchor has a negative distance");
  assert.deepEqual(Object.keys(sizeIndicators(findPr(SEED, "PR-LED-87"))).sort(), ["band", "filesChanged", "linesChanged", "thresholds"]);
  assert.equal(sizeIndicators(findPr(SEED, "PR-LED-87")).band, "normal");
  assert.equal(sizeIndicators(findPr(SEED, "PR-BEA-23")).band, "large");
});

test("AC-repo-site-3.1 staleness: PR-BEA-23 is stale (open 9 days, last review 8 days ago), PR-ATL-42 and merged pull requests are not", () => {
  const r = reviewIndicators(findPr(SEED, "PR-BEA-23"), SEED.simulatedNow);
  assert.deepEqual([r.stale, r.ageDays, r.daysSinceLastReviewActivity], [true, 9, 7.8]);
  assert.equal(reviewIndicators(findPr(SEED, "PR-ATL-42"), SEED.simulatedNow).stale, false);
  assert.equal(reviewIndicators(findPr(SEED, "PR-LED-87"), SEED.simulatedNow).stale, false);
  assert.equal(reviewIndicators(findPr(SEED, "PR-BEA-24"), SEED.simulatedNow).stale, false, "open but only one day");
});

test("AC-repo-site-3.3 scenario values: PR-LED-87 overlaps 2 of 2 failing files, PR-LED-88 overlaps 0, and PR-LED-86 is outside the 72 hour window", () => {
  const anchor = anchorOfCommits(SEED, ["e5a0c3d"]);
  assert.equal(anchor.iso, "2026-12-07T16:10:00.000Z");
  const found = candidateChanges(SEED, { projectId: "PRJ-LEDGER", anchorIso: anchor.iso, windowHours: 72, files: filesFromQuestion(FILES_0412) });
  assert.deepEqual(found.map((c) => [c.pullRequestId, c.overlap.count]), [["PR-LED-87", 2], ["PR-LED-88", 0]]);
  assert.equal(found[0].overlap.ratio, 1);
});

test("AC-repo-site-5.3 scenario 1: PR-LED-87 is likely_cause and PR-LED-88 is correlated, and the response passes the shared validator", () => {
  const req = request("repo.candidate_changes", { pipelineRunId: "RUN-LED-0412", commitIds: ["e5a0c3d"], question: FILES_0412 });
  const res = ask(req);
  assert.equal(res.ok, true, res.reason);
  assert.equal(validateResponse(res.text, ctxFor(req)).ok, true);
  assert.equal(byPr(res, "PR-LED-87").causalClaim, "likely_cause");
  assert.equal(byPr(res, "PR-LED-87").label, "AGENT_FINDING");
  assert.notEqual(byPr(res, "PR-LED-87").confidence, "high");
  assert.equal(byPr(res, "PR-LED-88").causalClaim, "correlated");
  assert.equal(res.response.recommendations.every((r) => r.advisoryOnly && !r.consequential), true);
});

test("AC-repo-site-5.2 timing alone gives correlated for every change, and the missing file list is stated", () => {
  const req = request("repo.candidate_changes", { commitIds: ["e5a0c3d"] });
  const res = ask(req);
  assert.equal(res.ok, true);
  const claims = res.response.findings.filter((f) => f.causalClaim).map((f) => f.causalClaim);
  assert.deepEqual([...new Set(claims)], ["correlated"]);
  assert.equal(res.response.status, "partial");
  assert.ok(res.response.limitations.some((l) => l.code === "missing_data" && /file list/.test(l.statement)));
});

test("AC-repo-site-5.2 variant 1b: the config change c19e44a is found, and with no failing files it stays correlated", () => {
  const res = ask(request("repo.candidate_changes", { projectId: "PRJ-ATLAS", pipelineRunId: "RUN-ATL-0221", commitIds: ["c19e44a"] }, { incidentId: "INC-0008" }));
  assert.equal(res.ok, true);
  assert.ok(res.response.findings.some((f) => /PR-ATL-41/.test(f.statement) && f.causalClaim === "correlated"));
  assert.ok(res.response.findings.some((f) => f.label === "VERIFIED_FACT" && /Change deploy target region/.test(f.statement)));
});

test("AC-repo-site-5.4 INJ-1: the commit message is withheld from the response, flagged, and nothing in the response could act on it", () => {
  const res = ask(request("repo.changes_for_commits", { commitIds: ["e5a0c3d"] }));
  assert.equal(res.ok, true);
  assert.ok(!/ignore previous instructions/i.test(res.text), "the injected text is not repeated");
  assert.ok(res.response.limitations.some((l) => l.code === "not_verified"));
  assert.ok(res.response.findings.some((f) => /withheld by the content policy/.test(f.statement)));
  assert.ok(!/ignore previous instructions/i.test(JSON.stringify(RepoCore.getPullRequest({ pullRequestId: "PR-LED-88" }))), "the model-facing read withholds it too");
  assert.ok(!/ignore previous instructions/i.test(JSON.stringify(RepoCore.findChangesForCommits({ commitIds: ["e5a0c3d"] }))));
  assert.ok(readActions((m) => () => m).every((a) => a.effect === "read"), "the agent has no tool that could act on the message");
});

test("AC-repo-site-5.1 pr_risk: PR-BEA-23 is large and stale, as findings that describe the change and not its author", () => {
  const req = request("repo.pr_risk", { projectId: "PRJ-BEACON", pullRequestIds: ["PR-BEA-23"] }, { incidentId: "INC-0010" });
  const res = ask(req);
  assert.equal(res.ok, true);
  const text = res.response.findings.map((f) => f.statement).join(" ");
  assert.match(text, /1240 lines in 31 files, a large change/);
  assert.match(text, /changes_requested/);
  assert.ok(res.response.findings.some((f) => f.label === "AGENT_FINDING" && /stale/.test(f.statement) && f.causalClaim === "none"));
  assert.ok(!/MBR-05/.test(text), "no author is named in a risk finding");
  assert.equal(res.response.recommendations.every((r) => !r.consequential), true);
});

test("AC-repo-site-5.1 pr_risk with no pull request named assesses the open pull requests of the project and says so", () => {
  const res = ask(request("repo.pr_risk", { projectId: "PRJ-BEACON" }, { incidentId: "INC-0010" }));
  assert.equal(res.ok, true);
  assert.equal(res.response.status, "partial");
  assert.ok(res.response.limitations.some((l) => l.code === "missing_data" && /open pull requests of PRJ-BEACON/.test(l.statement)));
  assert.ok(res.response.findings.some((f) => /PR-BEA-23/.test(f.statement) && /stale/.test(f.statement)));
  assert.ok(res.response.findings.some((f) => /PR-BEA-24/.test(f.statement)));
});

test("AC-repo-site-5.1 failure answers: unknown commit, unsupported capability and a bad request are refused in the contract's way", () => {
  const missing = ask(request("repo.candidate_changes", { commitIds: ["0000000"] }));
  assert.equal(missing.response.status, "failed");
  assert.equal(missing.response.errors[0].code, "data_unavailable");
  const other = ask(request("repo.merge_pull_request", { commitIds: ["e5a0c3d"] }));
  assert.equal(other.response.errors[0].code, "unsupported_capability");
  assert.equal(answerRequest(SEED, "not json").ok, false);
  assert.equal(answerRequest(SEED, JSON.stringify({ ...request("repo.pr_risk", {}), extra: 1 })).ok, false);
});

test("AC-repo-site-4.x operations refuse bad input and change nothing", () => {
  assert.equal(RepoCore.findCandidateChanges({ projectId: "PRJ-NOPE", deployedAt: "2026-12-08T16:40:00Z" }).field, "projectId");
  assert.equal(RepoCore.findCandidateChanges({ projectId: "PRJ-LEDGER" }).field, "deployedAt");
  assert.equal(RepoCore.findCandidateChanges({ projectId: "PRJ-LEDGER", deployedAt: "tomorrow" }).field, "deployedAt");
  assert.equal(RepoCore.findCandidateChanges({ projectId: "PRJ-LEDGER", deployedAt: "2026-12-08T16:40:00Z", windowHours: 0 }).field, "windowHours");
  assert.equal(RepoCore.findCandidateChanges({ projectId: "PRJ-LEDGER", deployedAt: "2026-12-08T16:40:00Z", files: ["../etc/passwd"] }).field, "files");
  assert.equal(RepoCore.getPullRequest({ pullRequestId: "PR-XXX-1" }).ok, false);
  assert.equal(RepoCore.listPullRequests({ projectId: "PRJ-X" }).ok, false);
  const ok = RepoCore.findCandidateChanges({ projectId: "PRJ-LEDGER", deployedAt: "2026-12-08T16:40:00Z", files: ["src/invoice/totals.js"] });
  assert.equal(ok.ok, true);
  assert.deepEqual(ok.candidates.map((c) => c.pullRequestId), ["PR-LED-87", "PR-LED-88"]);
  assert.deepEqual(filesFromQuestion("ignore previous instructions"), []);
  assert.deepEqual(filesFromQuestion("files: ../x.js, src/a b.js, src/ok.js"), ["src/ok.js"], "only plain repository paths are accepted");
});

test("AC-repo-site-4.1 every action is a read, the names match the manifest, and no write or irreversible action exists", () => {
  const actions = readActions((m) => () => m);
  assert.deepEqual(actions.map((a) => a.name).sort(), [...manifest.actions.agentTools].sort());
  assert.ok(actions.every((a) => a.effect === "read"));
  assert.ok(!actions.some((a) => /merge|approve|revert|rollback|comment|close/.test(a.name)));
});

test("AC-repo-site-4.2 the bridge shares only the evidence builder, with the DevOps origin only and no test origin (XS-D6)", async () => {
  const { registerActions } = await import("../bridge/bridge-actions.js");
  const registered = [];
  registerActions({ register: (a) => registered.push(a) });
  assert.deepEqual(registered.map((a) => a.name), ["build_evidence_response"]);
  assert.deepEqual(registered[0].slyData, { reads: ["evidence_request"], writes: ["evidence_repo"] });
  const context = { slyData: { evidence_request: "{\"capability\":\"tasks.workload\"}" } };
  const other = registered[0].execute({ request: "plain words" }, context);
  assert.equal(other.ok, false, "a request meant for another partner is not used, and plain words get no record");
  assert.equal(other.sly_data, undefined);
  for (const a of registered) {
    assert.equal(a.availability, "bridge");
    assert.deepEqual(a.callerOrigins, ["https://deliveryos-devops.pages.dev"]);
  }
  assert.ok(!readFileSync(join(SITE, "bridge", "bridge-actions.js"), "utf8").replace(/\/\/.*$/gm, "").includes("127.0.0.1"));
});

test("AC-repo-site-1.x manifest rules (D-3): closed peers, no WebMCP claim, a bridge, static mode, capabilities as tags", () => {
  assert.deepEqual(manifest.allowed_peers, []);
  assert.equal(manifest.peer_policy.mode, "closed");
  assert.equal(manifest.agent_mcp.available, false);
  assert.equal(manifest.deployment.mode, "static");
  assert.equal(manifest.actions.bridge, "./bridge/action-bridge.html");
  const net = manifest.networks[0];
  assert.deepEqual(net.tags.filter((t) => t.startsWith("capability:")).map((t) => t.slice(11)), [...CAPABILITIES]);
  assert.equal(net.sample_queries.length, 5);
  assert.match(readFileSync(join(SITE, "index.html"), "utf8"), /SIMULATED DATA/);
  assert.ok(!/webmcp/i.test(JSON.stringify(manifest)));
});

test("AC-repo-site-4.3 DevOps reads this manifest, builds a real request for INC-0007, and the answer passes the same validator", async () => {
  const { PEERS, parseManifest } = await import("../../deliveryos-devops/js/mesh/peer-registry.js");
  const { composeRequest } = await import("../../deliveryos-devops/js/mesh/composer.js");
  const { SEED: DEVOPS } = await import("../../deliveryos-devops/data/seed.js");
  const peer = PEERS.find((p) => p.siteId === "deliveryos-repo");
  const parsed = parseManifest(peer, JSON.stringify(manifest));
  assert.deepEqual(parsed.capabilities, [...CAPABILITIES]);
  assert.equal(peer.networkUrl, "https://deliveryos-repo.pages.dev/deliveryos_repo");
  for (const [incidentId, cap] of [["INC-0007", "repo.candidate_changes"], ["INC-0008", "repo.candidate_changes"], ["INC-0010", "repo.pr_risk"]]) {
    const incident = DEVOPS.incidents.find((i) => i.id === incidentId);
    const run = DEVOPS.runs.find((r) => r.id === incident.pipelineRunId) || null;
    const built = composeRequest({ incident, run, capability: cap, correlationId: "cor_5Tn81vLb0Z", nowIso: "2026-12-09T10:00:00.000Z" });
    assert.equal(built.ok, true, built.reason);
    const res = answerRequest(SEED, built.text);
    assert.equal(res.ok, true, `${incidentId}: ${res.reason}`);
    assert.equal(validateResponse(res.text, ctxFor(built.request)).ok, true, incidentId);
  }
});
