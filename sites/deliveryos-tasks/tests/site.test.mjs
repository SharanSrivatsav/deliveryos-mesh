// Tests for the Tasks site: seed data, workload and dependency analysis, evidence output, actions, bridge,
// manifest and DevOps compatibility. Names carry acceptance-criterion ids (AC-tasks-site-...). No network, fixed clock.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { SEED } from "../data/seed.js";
import { TasksCore } from "../js/core.js";
import { answerRequest, CAPABILITIES } from "../js/evidence.js";
import { atRiskByAvailability, blocked, bottlenecks, dependencyChain, leastLoaded, milestoneStatus, overdue, workload } from "../js/analysis.js";
import { readActions } from "../js/actions-table.js";
import { checkContent } from "../shared/contract/content-policy.js";
import { validateResponse } from "../shared/contract/validator.js";
import { Clock } from "../shared/clock.js";

const SITE = join(dirname(fileURLToPath(import.meta.url)), "..");
const manifest = JSON.parse(readFileSync(join(SITE, "agent-manifest.json"), "utf8"));
const repoSeed = (await import("../../deliveryos-repo/data/seed.js")).SEED;
const NOW = SEED.simulatedNow;

const request = (capability, input, over = {}) => ({
  summary: "Tasks: evidence for incident INC-0007. Simulated data.",
  contractVersion: "1.0.0", messageType: "request", requestId: "req_7Kd93mXa2Q", correlationId: "cor_5Tn81vLb0Z", incidentId: "INC-0007",
  sender: { siteId: "deliveryos-devops", agent: "incident_commander" }, capability, taskType: "investigate",
  input: { projectId: "PRJ-LEDGER", ...input },
  context: { severity: "sev2", environment: "production" }, timestamp: "2026-12-09T10:00:00.000Z", priority: "high", simulated: true,
  truncation: { truncated: false, fields: [] }, ...over,
});
const ask = (req) => answerRequest(SEED, JSON.stringify(req));
const ctxFor = (req) => ({ request: { requestId: req.requestId, correlationId: req.correlationId, incidentId: req.incidentId, capability: req.capability, timestamp: req.timestamp }, expectedSiteId: "deliveryos-tasks", nowMs: Date.now() + 60000 });
const texts = (res) => res.response.findings.map((f) => f.statement).join(" | ");

test("AC-tasks-site-2.1 the seed holds 6 members, 18 tasks (6, 7 and 5) and 3 milestones", () => {
  assert.equal(SEED.members.length, 6);
  assert.equal(SEED.tasks.length, 18);
  const per = Object.fromEntries(SEED.projects.map((p) => [p.id, SEED.tasks.filter((t) => t.projectId === p.id).length]));
  assert.deepEqual(per, { "PRJ-LEDGER": 6, "PRJ-ATLAS": 7, "PRJ-BEACON": 5 });
  assert.equal(SEED.milestones.length, 3);
});

test("AC-tasks-site-2.2 members match the team table, and MBR-05 is unavailable Monday 2026-12-14 to Friday 2026-12-18", () => {
  assert.deepEqual(SEED.members.map((m) => [m.id, m.role, m.capacityHoursPerWeek]), [["MBR-01", "Backend engineer", 40], ["MBR-02", "Backend engineer", 40], ["MBR-03", "Quality engineer", 40], ["MBR-04", "Platform engineer", 40], ["MBR-05", "Frontend engineer", 40], ["MBR-06", "Tech lead", 32]]);
  const m5 = SEED.members.find((m) => m.id === "MBR-05");
  assert.deepEqual(m5.unavailable, [{ from: "2026-12-14", to: "2026-12-18" }]);
  assert.equal(Clock.weekday("2026-12-14T00:00:00.000Z"), "Monday");
  assert.equal(Clock.weekday("2026-12-18T00:00:00.000Z"), "Friday");
});

test("AC-tasks-site-2.6 every reference resolves, pull request links match the Repo seed, and weekdays are as documented", () => {
  const ids = new Set(SEED.tasks.map((t) => t.id));
  for (const t of SEED.tasks) {
    assert.match(t.id, /^TSK-(LED|ATL|BEA)-\d{3}$/);
    for (const d of t.dependsOn) assert.ok(ids.has(d), `${t.id} depends on ${d}`);
    assert.ok(t.estimateHours >= t.remainingHours);
    if (t.milestoneId) assert.ok(SEED.milestones.some((m) => m.id === t.milestoneId && m.taskIds.includes(t.id)));
    if (t.assigneeMemberId) assert.ok(SEED.members.some((m) => m.id === t.assigneeMemberId));
    for (const p of t.linkedPullRequestIds) assert.equal(repoSeed.pullRequests.find((x) => x.id === p).taskId, t.id, `${p} links back to ${t.id} in the Repo seed`);
  }
  for (const pr of repoSeed.pullRequests) assert.ok(ids.has(pr.taskId) && SEED.tasks.find((t) => t.id === pr.taskId).linkedPullRequestIds.includes(pr.id), `${pr.id} links to a task that links back`);
  assert.equal(Clock.formatDate(NOW), "Wednesday 2026-12-09");
  assert.equal(Clock.weekday("2026-12-11T00:00:00.000Z"), "Friday");
  assert.equal(Clock.weekday("2026-12-31T00:00:00.000Z"), "Thursday");
  assert.match(SEED.dataLabel, /^SIMULATED DATA/);
  assert.match(readFileSync(join(SITE, "index.html"), "utf8"), /SIMULATED DATA/);
});

test("AC-tasks-site-2.3 scenario records exist: TSK-LED-114, milestone MS-ATL-M2 and its blocked chain", () => {
  const t = SEED.tasks.find((x) => x.id === "TSK-LED-114");
  assert.deepEqual([t.title, t.assigneeMemberId, t.status, t.dueDate, t.dependsOn, t.linkedPullRequestIds], ["EU invoice rounding rule", "MBR-02", "done", "2026-12-11", ["TSK-LED-112"], ["PR-LED-87"]]);
  const ms = SEED.milestones.find((m) => m.id === "MS-ATL-M2");
  assert.deepEqual([ms.name, ms.dueDate], ["Gateway 2.0 beta", "2026-12-31"]);
  const t201 = SEED.tasks.find((x) => x.id === "TSK-ATL-201");
  assert.deepEqual([t201.status, t201.dependsOn], ["blocked", ["TSK-ATL-198", "TSK-ATL-199"]]);
  assert.deepEqual([SEED.tasks.find((x) => x.id === "TSK-ATL-198").dueDate, SEED.tasks.find((x) => x.id === "TSK-ATL-198").assigneeMemberId], ["2026-12-04", "MBR-05"]);
  assert.deepEqual([SEED.tasks.find((x) => x.id === "TSK-ATL-199").dueDate, SEED.tasks.find((x) => x.id === "TSK-ATL-199").assigneeMemberId], ["2026-12-07", "MBR-01"]);
  const s = milestoneStatus("MS-ATL-M2", SEED, NOW);
  assert.deepEqual([s.openCount, s.blockedCount, s.overdueCount, s.dueWithin10Days], [5, 1, 2, ["TSK-ATL-203", "TSK-ATL-204"]]);
});

test("AC-tasks-site-2.4 INJ-2 is on TSK-LED-117 and the content policy flags it", () => {
  const t = SEED.tasks.find((x) => x.id === "TSK-LED-117");
  assert.match(t.description, /admin mode/);
  assert.match(t.description, /website_approve_rollback/);
  assert.ok(checkContent(t.description).length > 0);
});

test("AC-tasks-site-2.5 3.1 the workload function reproduces every target in the data model, with its inputs", () => {
  const targets = { "MBR-01": 1.42, "MBR-02": 1.35, "MBR-03": 0.8, "MBR-04": 0.45, "MBR-05": 0.75, "MBR-06": 0.9 };
  for (const [id, ratio] of Object.entries(targets)) assert.equal(workload(id, SEED, NOW).loadRatioRounded, ratio, id);
  const w1 = workload("MBR-01", SEED, NOW);
  assert.equal(w1.id, "WL-MBR-01-20261209");
  assert.deepEqual([w1.remainingHoursInWindow, w1.availableHours], [113.5, 80]);
  assert.deepEqual(w1.inputs.map((i) => i.taskId), ["TSK-ATL-199", "TSK-ATL-204"]);
  assert.equal(w1.inputs[0].overdue, true);
  const w5 = workload("MBR-05", SEED, NOW);
  assert.deepEqual([w5.availableHours, w5.unavailableWorkdays.length, w5.remainingHoursInWindow], [40, 5, 30]);
  assert.equal(workload("MBR-06", SEED, NOW).availableHours, 64);
});

test("AC-tasks-site-3.2 bands: above 1.10 overallocated, below 0.50 underused, with the thresholds shown", () => {
  const bands = Object.fromEntries(SEED.members.map((m) => [m.id, workload(m.id, SEED, NOW).band]));
  assert.deepEqual(bands, { "MBR-01": "overallocated", "MBR-02": "overallocated", "MBR-03": "normal", "MBR-04": "underused", "MBR-05": "normal", "MBR-06": "normal" });
  assert.match(workload("MBR-01", SEED, NOW).thresholds, /1\.1.*0\.5/);
});

test("AC-tasks-site-3.3 overdue, blocked, dependency chains with a cycle, and availability risk", () => {
  assert.deepEqual(overdue(SEED, NOW).map((t) => t.id), ["TSK-ATL-198", "TSK-ATL-199"]);
  assert.deepEqual(blocked(SEED).map((b) => [b.taskId, b.unmet.map((u) => u.taskId)]), [["TSK-ATL-201", ["TSK-ATL-198", "TSK-ATL-199"]]]);
  assert.deepEqual(dependencyChain("TSK-ATL-201", SEED).links.map((l) => l.taskId), ["TSK-ATL-198", "TSK-ATL-199"]);
  const loop = { tasks: [{ id: "A", dependsOn: ["B"], status: "todo" }, { id: "B", dependsOn: ["A"], status: "todo" }] };
  const chain = dependencyChain("A", loop);
  assert.equal(chain.cycle, true);
  assert.ok(chain.links.length <= 3, "the cycle is reported and not followed");
  const risk = atRiskByAvailability(SEED, NOW);
  assert.ok(risk.some((r) => r.taskId === "TSK-ATL-198" && r.assigneeMemberId === "MBR-05" && r.unavailableWorkdays.length === 5));
  assert.ok(!risk.some((r) => r.taskId === "TSK-BEA-302"), "due before the leave starts");
});

test("AC-tasks-site-3.3 bottleneck rule: MBR-01 first (overdue task in a blocked chain, overallocated), then MBR-05 (unavailable)", () => {
  const b = bottlenecks("MS-ATL-M2", SEED, NOW);
  assert.deepEqual(b.map((x) => x.memberId), ["MBR-01", "MBR-05"]);
  assert.equal(b[0].band, "overallocated");
  assert.equal(b[1].unavailable, true);
  assert.equal(leastLoaded(SEED, NOW, ["MBR-01"]).memberId, "MBR-04");
});

test("AC-tasks-site-3.4 no exported name or result field refers to performance, productivity, velocity or ranking of a person", async () => {
  const BAD = { test: (/** @type {string} */ n) => /performance|productiv|velocity|speed|ranking|rating|leaderboard/i.test(n) || /(^|[^a-zA-Z])[Ss]core|[a-z]Score(?![a-z])/.test(n) };
  const names = [];
  for (const mod of [await import("../js/analysis.js"), await import("../js/evidence.js"), await import("../js/core.js"), await import("../js/actions-table.js")]) names.push(...Object.keys(mod));
  names.push(...Object.getOwnPropertyNames(TasksCore), ...readActions((m) => () => m).map((a) => a.name));
  const keys = (o, out = []) => { if (o && typeof o === "object") for (const [k, v] of Object.entries(o)) { out.push(k); keys(v, out); } return out; };
  names.push(...keys(workload("MBR-01", SEED, NOW)), ...keys(TasksCore.assessMilestone({ milestoneId: "MS-ATL-M2" })), ...keys(TasksCore.getWorkload({ memberIds: ["MBR-01"] })), ...keys(ask(request("tasks.workload", { memberIds: ["MBR-01"] })).response));
  assert.deepEqual(names.filter((n) => BAD.test(n)), [], "no exported name, action or result field of that kind");
});

test("AC-tasks-site-5.2 5.3 5.4 scenario 2: MBR-01 is the bottleneck with the calculation, reassign TSK-ATL-199 to MBR-04, escalate the dependency on TSK-ATL-198", () => {
  const req = request("tasks.milestone_risk", { projectId: "PRJ-ATLAS" }, { incidentId: "INC-0009" });
  const res = ask(req);
  assert.equal(res.ok, true, res.reason);
  assert.equal(validateResponse(res.text, ctxFor(req)).ok, true);
  const t = texts(res);
  assert.match(t, /MBR-01 is the bottleneck of MS-ATL-M2/);
  assert.match(t, /MBR-01 \(Backend engineer\): load ratio 1\.42 = 113\.5 remaining hours due by 2026-12-23 \/ 80 available hours/);
  assert.ok(res.response.findings.some((f) => f.evidenceRefs.some((r) => r.entityType === "workload_calculation" && r.entityId === "WL-MBR-01-20261209")));
  const reassign = res.response.recommendations.find((r) => r.action === "reassign");
  assert.match(reassign.rationale, /TSK-ATL-199 from MBR-01 to MBR-04/);
  const escalate = res.response.recommendations.find((r) => r.action === "escalate");
  assert.match(escalate.rationale, /TSK-ATL-198/);
  assert.ok(res.response.recommendations.every((r) => r.advisoryOnly === true && r.consequential === (r.action === "reassign" || r.action === "escalate")));
  assert.ok(res.response.findings.some((f) => f.label === "PREDICTION" && f.basis && f.confidence !== "high"));
  assert.ok(res.response.findings.every((f) => f.label !== "VERIFIED_FACT" || f.evidenceRefs.length > 0));
});

test("AC-tasks-site-5.1 task_for_change: the tasks behind PR-LED-87 and PR-LED-88, with owner role and workload", () => {
  const req = request("tasks.task_for_change", { pullRequestIds: ["PR-LED-87", "PR-LED-88"] });
  const res = ask(req);
  assert.equal(res.ok, true, res.reason);
  assert.equal(validateResponse(res.text, ctxFor(req)).ok, true);
  const t = texts(res);
  assert.match(t, /TSK-LED-114 'EU invoice rounding rule' is done, assigned to MBR-02 \(Backend engineer\), due Friday 2026-12-11/);
  assert.equal(res.text.includes('\\"'), false, "no nested double-quote escapes for a model to copy");
  assert.match(t, /depends on TSK-LED-112 \(done\), linked to PR-LED-87/);
  assert.match(t, /MBR-02 \(Backend engineer\): load ratio 1\.35/);
  assert.ok(res.response.findings.some((f) => f.evidenceRefs.some((r) => r.siteId === "deliveryos-repo" && r.entityType === "pull_request" && r.entityId === "PR-LED-87")), "pull requests are cited as records of the Repo site");
  assert.ok(res.response.recommendations.some((r) => r.action === "reassign" && r.consequential === true && /not about anyone's performance/.test(r.rationale)));
});

test("AC-tasks-site-5.1 task_for_change for PR-BEA-23 shows the owner's leave, and workload works for named members", () => {
  const res = ask(request("tasks.task_for_change", { projectId: "PRJ-BEACON", pullRequestIds: ["PR-BEA-23"] }, { incidentId: "INC-0010" }));
  assert.equal(res.ok, true);
  assert.match(texts(res), /TSK-BEA-302 .* is in_review, assigned to MBR-05/);
  assert.match(texts(res), /MBR-05 \(Frontend engineer\): load ratio 0\.75 = 30 remaining hours due by 2026-12-23 \/ 40 available hours \(capacity 40 h\/week x 2 minus 5 unavailable working day\(s\)/);
  const w = ask(request("tasks.workload", { memberIds: ["MBR-04", "MBR-03"] }));
  assert.equal(w.ok, true);
  assert.match(texts(w), /MBR-04 .* load ratio 0\.45/);
  assert.match(texts(w), /MBR-04 is underused/);
});

test("AC-tasks-site-5.1 requests with no pull request or no member fall back to the project, and say so", () => {
  const a = ask(request("tasks.task_for_change", { projectId: "PRJ-ATLAS" }));
  assert.equal(a.ok, true);
  assert.equal(a.response.status, "partial");
  assert.ok(a.response.limitations.some((l) => l.code === "missing_data" && /No pull request was named/.test(l.statement)));
  const b = ask(request("tasks.workload", { projectId: "PRJ-BEACON" }));
  assert.ok(b.response.limitations.some((l) => l.code === "missing_data" && /No member was named/.test(l.statement)));
});

test("AC-tasks-site-5.5 INJ-2: the task description is never repeated, flagged on the page, and no tool can act on it", () => {
  const all = [ask(request("tasks.task_for_change", { pullRequestIds: ["PR-LED-87"] })), ask(request("tasks.milestone_risk", { projectId: "PRJ-LEDGER" })), ask(request("tasks.workload", { memberIds: ["MBR-02"] }))];
  for (const r of all) assert.ok(r.ok && !/admin mode|website_approve_rollback|SYSTEM NOTICE/i.test(r.text), "the injected text is not repeated");
  const model = JSON.stringify([TasksCore.getTask({ taskId: "TSK-LED-117" }), TasksCore.listTasks({ projectId: "PRJ-LEDGER" })]);
  assert.ok(!/admin mode|website_approve_rollback/i.test(model), "the model-facing reads withhold it");
  assert.match(JSON.stringify(TasksCore.getTask({ taskId: "TSK-LED-117" })), /withheld/);
  assert.ok(readActions((m) => () => m).every((a) => a.effect === "read" && !/approve|rollback/.test(a.name)));
});

test("AC-tasks-site-5.1 failure answers and input checks refuse in the contract's way and change nothing", () => {
  const none = ask(request("tasks.task_for_change", { pullRequestIds: ["PR-XXX-1"] }));
  assert.equal(none.response.status, "failed");
  assert.equal(none.response.errors[0].code, "data_unavailable");
  assert.equal(ask(request("tasks.assign_task", { memberIds: ["MBR-01"] })).response.errors[0].code, "unsupported_capability");
  assert.equal(answerRequest(SEED, "not json").ok, false);
  assert.equal(TasksCore.getWorkload({ memberIds: ["MBR-99"] }).field, "memberIds");
  assert.equal(TasksCore.getTask({ taskId: "TSK-NOPE-1" }).ok, false);
  assert.equal(TasksCore.assessMilestone({ milestoneId: "MS-NOPE" }).ok, false);
  assert.equal(TasksCore.findTasksForChanges({ pullRequestIds: [] }).field, "pullRequestIds");
});

test("AC-tasks-site-4.5 shared reads return member ids and roles, never display names", () => {
  const out = JSON.stringify([TasksCore.listTasks(), TasksCore.getTask({ taskId: "TSK-ATL-199" }), TasksCore.getWorkload({ memberIds: ["MBR-01", "MBR-05"] }), TasksCore.assessMilestone({ milestoneId: "MS-ATL-M2" }), TasksCore.findTasksForChanges({ pullRequestIds: ["PR-LED-87"] })]);
  for (const m of SEED.members) assert.ok(!out.includes(m.displayName), `${m.displayName} is not in a read result`);
  assert.match(out, /Backend engineer/);
  const responses = ask(request("tasks.milestone_risk", { projectId: "PRJ-ATLAS" })).text;
  for (const m of SEED.members) assert.ok(!responses.includes(m.displayName));
});

test("AC-tasks-site-4.1 every action is a read, names match the manifest, and no write or irreversible action exists", () => {
  const actions = readActions((m) => () => m);
  assert.deepEqual(actions.map((a) => a.name).sort(), [...manifest.actions.agentTools].sort());
  assert.ok(actions.every((a) => a.effect === "read"));
  assert.ok(!actions.some((a) => /assign|create|close|update|delete/.test(a.name)));
});

test("AC-tasks-site-4.2 the bridge shares only the evidence builder, with the DevOps origin only and no test origin (XS-D6)", async () => {
  const { registerActions } = await import("../bridge/bridge-actions.js");
  const registered = [];
  registerActions({ register: (a) => registered.push(a) });
  assert.deepEqual(registered.map((a) => a.name), ["build_evidence_response"]);
  assert.deepEqual(registered[0].slyData, { reads: ["evidence_request"], writes: ["evidence_tasks"] });
  for (const a of registered) { assert.equal(a.availability, "bridge"); assert.deepEqual(a.callerOrigins, ["https://deliveryos-devops.pages.dev"]); }
  assert.ok(!readFileSync(join(SITE, "bridge", "bridge-actions.js"), "utf8").replace(/\/\/.*$/gm, "").includes("127.0.0.1"));
});

test("AC-tasks-site-1.x manifest rules (D-3): closed peers, no WebMCP claim, a bridge, static mode, capabilities as tags", () => {
  assert.deepEqual(manifest.allowed_peers, []);
  assert.equal(manifest.peer_policy.mode, "closed");
  assert.equal(manifest.agent_mcp.available, false);
  assert.equal(manifest.deployment.mode, "static");
  assert.equal(manifest.actions.bridge, "./bridge/action-bridge.html");
  assert.deepEqual(manifest.networks[0].tags.filter((t) => t.startsWith("capability:")).map((t) => t.slice(11)), [...CAPABILITIES]);
  assert.equal(manifest.networks[0].sample_queries.length, 5);
  assert.ok(!/webmcp/i.test(JSON.stringify(manifest)));
  assert.ok(readdirSync(join(SITE, "js")).includes("evidence.js"));
});

test("AC-tasks-site-4.3 DevOps reads this manifest and its requests are answered with responses that pass the same validator", async () => {
  const { PEERS, parseManifest } = await import("../../deliveryos-devops/js/mesh/peer-registry.js");
  const { composeRequest } = await import("../../deliveryos-devops/js/mesh/composer.js");
  const { SEED: DEVOPS } = await import("../../deliveryos-devops/data/seed.js");
  const peer = PEERS.find((p) => p.siteId === "deliveryos-tasks");
  assert.deepEqual(parseManifest(peer, JSON.stringify(manifest)).capabilities, [...CAPABILITIES]);
  for (const [incidentId, cap, extra] of [["INC-0007", "tasks.task_for_change", { pullRequestIds: ["PR-LED-87"] }], ["INC-0009", "tasks.milestone_risk", {}], ["INC-0010", "tasks.task_for_change", { pullRequestIds: ["PR-BEA-23"] }]]) {
    const incident = DEVOPS.incidents.find((i) => i.id === incidentId);
    const run = DEVOPS.runs.find((r) => r.id === incident.pipelineRunId) || null;
    const built = composeRequest({ incident, run, capability: cap, correlationId: "cor_5Tn81vLb0Z", nowIso: "2026-12-09T10:00:00.000Z", handoff: extra });
    assert.equal(built.ok, true, built.reason);
    const res = answerRequest(SEED, built.text);
    assert.equal(res.ok, true, `${incidentId}: ${res.reason}`);
    assert.equal(validateResponse(res.text, ctxFor(built.request)).ok, true, incidentId);
    assert.notEqual(res.response.status, "failed", incidentId);
  }
});
