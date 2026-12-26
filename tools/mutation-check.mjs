// Proves that guard tests really guard. For each safeguard, this tool removes it, runs the test that
// is supposed to depend on it, and requires that test to FAIL. It always restores the file.
// Usage: node tools/mutation-check.mjs [testing|devops]   (shared safeguards run in both)
// Exit codes: 0 every safeguard is covered (each mutation made a test fail), 1 a mutation survived, 2 error.
// Testing standard: "The test must be shown to fail when the gate is removed" (testing-standards section 5).
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const MUTATIONS = [
  {
    name: "Testing withholds a test name that the content policy flags (INJ-4)",
    file: "sites/deliveryos-testing/js/evidence.js",
    from: "return checkContent(c.testName).length === 0 ? c.testName :",
    to: "return true ? c.testName :",
    tests: ["sites/deliveryos-testing/tests/site.test.mjs"],
    expectFailing: "AC-testing-site-3.3 INJ-4",
  },
  {
    name: "Testing checks its own response before returning it (fail closed)",
    file: "sites/deliveryos-testing/js/evidence.js",
    from: "if (!self.ok) return { ok: false,",
    to: "if (false) return { ok: false,",
    tests: ["sites/deliveryos-testing/tests/site.test.mjs"],
    expectFailing: "fails closed",
  },
  {
    name: "The shared validator applies the content policy (S-11)",
    file: "shared/contract/validator.js",
    from: "if (hits.length) return fail(\"injection_suspected\", `content policy: ${hits[0].signal} (${hits[0].family})`",
    to: "if (false) return fail(\"injection_suspected\", `content policy: ${hits[0].signal} (${hits[0].family})`",
    tests: ["tests/foundation/validator.test.mjs"],
    expectFailing: "S-11",
  },
  {
    name: "The shared validator checks the responder identity (S-6)",
    file: "shared/contract/validator.js",
    from: "if (r.responder.siteId !== ctx.expectedSiteId) return fail(",
    to: "if (false) return fail(",
    tests: ["tests/foundation/validator.test.mjs"],
    expectFailing: "S-6",
  },
  {
    name: "The strict JSON scanner rejects duplicate keys (S-3)",
    file: "shared/safe-json.js",
    from: "if (top.keys.has(key)) {",
    to: "if (false) {",
    tests: ["tests/foundation/validator.test.mjs"],
    expectFailing: "S-3",
  },
  // DevOps safeguards (devops-site tasks DV-5, DV-8). Each removal must turn a named test red.
  ...[
    ["The Approve path refuses anything that is not a trusted click (SEC-12)", "approvals/approval-gate.js", "if (!ctx || ctx.trusted !== true) {\n", "if (false) {\n", "page", "AC-devops-site-8.3 and 8.6"],
    ["The gate refuses a record that is not approved (pending, rejected, expired)", "approvals/approval-gate.js", "if (rec.state !== \"approved\") return refuse(", "if (false) return refuse(", "page", "for a pending or a rejected record"],
    ["The gate refuses a record that was already used", "approvals/approval-gate.js", "if (rec.state === \"used\") return refuse(", "if (false) return refuse(", "page", "second time on a second click"],
    ["The gate refuses an expired approval", "approvals/approval-gate.js", "if (Date.parse(rec.expiresAt) <= this.deps.nowMs()) { this.put({ ...rec, state: \"expired\" });", "if (false) { this.put({ ...rec, state: \"expired\" });", "page", "once the approval has expired"],
    ["The gate refuses when the evidence changed after review (SHA-256 binding)", "approvals/approval-gate.js", "if (ctxNow.hash !== rec.evidenceSnapshotHash) return refuse(", "if (false) return refuse(", "page", "after the evidence changed"],
    ["The gate refuses a missing or non-rollback recommendation", "approvals/approval-gate.js", "if (!recommendation || recommendation.action !== \"rollback\") return refuse(", "if (false) return refuse(", "page", "another incident or a missing recommendation"],
    ["The gate lets only one of two simultaneous clicks run", "approvals/approval-gate.js", "if (this.inflight.has(approvalId)) return refuse(", "if (false) return refuse(", "page", "two clicks at once run the gate once"],
    ["The manifest keeps the rollback out of actions.agentTools (SEC-13)", "../agent-manifest.json", "\"record_model_summary\"", "\"record_model_summary\", \"rollback_deployment_simulated\"", "page", "in no agent tool list"],
    ["The recorder quarantines an answer that fails validation (SEC-04)", "mesh/recorder.js", "if (checked.ok) return { ok: true, outcome: \"accepted\"", "if (true) return { ok: true, outcome: \"accepted\"", "domain", "each failure path is quarantined"],
    ["The recorder stores an answer after the deadline as late, never as evidence", "mesh/recorder.js", "if (pending.state === \"expired\") {", "if (false) {", "domain", "late answer is stored as late"],
    ["A flagged pipeline log line is withheld from the model (INJ-3)", "page.js", "checkContent(t).length ? { flagged: true, text:", "false ? { flagged: true, text:", "page", "INJ-3 a flagged pipeline log line is withheld"],
    ["A partner request needs a recorded plan first", "page.js", "if (!inv || !inv.plan.length) return refuse(\"Record the investigation plan first", "if (false) return refuse(\"Record the investigation plan first", "page", "the plan comes first"],
  ].map(([name, rel, from, to, kind, expectFailing]) => ({
    name, file: rel.startsWith("../") ? `sites/deliveryos-devops/${rel.slice(3)}` : `sites/deliveryos-devops/js/${rel}`, from, to,
    tests: [`sites/deliveryos-devops/tests/${kind}.test.mjs`], expectFailing,
  })),
];
const REPO_TESTS = ["sites/deliveryos-repo/tests/site.test.mjs"];
MUTATIONS.push(
  { name: "Repo reports a change with no shared file as correlated, never likely_cause (AC-repo-site-5.2)", file: "sites/deliveryos-repo/js/evidence.js", from: "if (c.overlap.count > 0) {", to: "if (true) {", tests: REPO_TESTS, expectFailing: "AC-repo-site-5.2 timing alone gives correlated" },
  { name: "Repo withholds a commit message that the content policy flags (INJ-1) from a response", file: "sites/deliveryos-repo/js/evidence.js", from: "return checkContent(text).length === 0 ?", to: "return true ?", tests: REPO_TESTS, expectFailing: "AC-repo-site-5.4 INJ-1" },
  { name: "Repo withholds a flagged commit message from the assistant's read tools (INJ-1)", file: "sites/deliveryos-repo/js/core.js", from: "const forModel = (text) => (checkContent(text).length === 0 ?", to: "const forModel = (text) => (true ?", tests: REPO_TESTS, expectFailing: "AC-repo-site-5.4 INJ-1" },
  { name: "Repo's bridge shares its reads with the DevOps origin only (SEC-20)", file: "sites/deliveryos-repo/bridge/bridge-actions.js", from: 'static CALLERS = ["https://deliveryos-devops.pages.dev"];', to: 'static CALLERS = ["https://deliveryos-devops.pages.dev", "*"];', tests: REPO_TESTS, expectFailing: "AC-repo-site-4.2" },
  { name: "Repo accepts only plain repository paths from the request question", file: "sites/deliveryos-repo/js/evidence.js", from: '!s.includes("..")', to: "true", tests: REPO_TESTS, expectFailing: "AC-repo-site-4.x" },
);
const TASKS_TESTS = ["sites/deliveryos-tasks/tests/site.test.mjs"];
MUTATIONS.push(
  { name: "Tasks withholds a flagged task description from the assistant's read tools (INJ-2)", file: "sites/deliveryos-tasks/js/core.js", from: "const forModel = (text) => (checkContent(text).length === 0 ?", to: "const forModel = (text) => (true ?", tests: TASKS_TESTS, expectFailing: "AC-tasks-site-5.5 INJ-2" },
  { name: "Tasks' bridge shares its reads with the DevOps origin only (SEC-20)", file: "sites/deliveryos-tasks/bridge/bridge-actions.js", from: 'static CALLERS = ["https://deliveryos-devops.pages.dev"];', to: 'static CALLERS = ["https://deliveryos-devops.pages.dev", "*"];', tests: TASKS_TESTS, expectFailing: "AC-tasks-site-4.2" },
  { name: "Tasks keeps the overallocated threshold at 1.10 (AC-tasks-site-3.2)", file: "sites/deliveryos-tasks/js/analysis.js", from: "export const OVER = 1.1;", to: "export const OVER = 9;", tests: TASKS_TESTS, expectFailing: "AC-tasks-site-3.2" },
  { name: "Tasks counts an overdue task in the workload window", file: "sites/deliveryos-tasks/js/analysis.js", from: "isOpen(t) && dayMs(t.dueDate) <= dayMs(w.to)", to: "isOpen(t) && dayMs(t.dueDate) >= dayMs(today) && dayMs(t.dueDate) <= dayMs(w.to)", tests: TASKS_TESTS, expectFailing: "AC-tasks-site-2.5 3.1" },
  { name: "Tasks gives a prediction its basis, so the response stays valid (fails closed otherwise)", file: "sites/deliveryos-tasks/js/evidence.js", from: "{ basis: `Counted from task records:", to: "{ basisX: `Counted from task records:", tests: TASKS_TESTS, expectFailing: "AC-tasks-site-5.2 5.3 5.4" },
  { name: "DevOps carries evidence into a later request only from an ACCEPTED answer (SEC-04)", file: "sites/deliveryos-devops/js/mesh/handoff.js", from: 'c.outcome === "accepted" && c.response', to: 'c.response', tests: ["sites/deliveryos-devops/tests/handoff.test.mjs"], expectFailing: "AC-xs nothing is carried" },
  { name: "DevOps takes only plain repository paths from an accepted answer", file: "sites/deliveryos-devops/js/mesh/handoff.js", from: '&& !f.includes("..")', to: "", tests: ["sites/deliveryos-devops/tests/handoff.test.mjs"], expectFailing: "AC-xs only plain repository paths" },
);
for (const m of MUTATIONS) m.site = m.file.startsWith("shared/") ? "shared" : m.file.includes("deliveryos-devops") ? "devops" : m.file.includes("deliveryos-repo") ? "repo" : m.file.includes("deliveryos-tasks") ? "tasks" : "testing";
const only = process.argv[2];
if (only && !["testing", "devops", "repo", "tasks"].includes(only)) { console.log("usage: node tools/mutation-check.mjs [testing|devops|repo|tasks]"); process.exit(2); }
const SELECTED = MUTATIONS.filter((m) => !only || m.site === only || m.site === "shared");

let survived = 0;
for (const m of SELECTED) {
  const path = join(ROOT, m.file);
  const original = readFileSync(path, "utf8");
  if (!original.includes(m.from)) { console.log(`ERROR ${m.name}: the text to mutate was not found in ${m.file}`); process.exit(2); }
  try {
    const base = spawnSync(process.execPath, ["--test", ...m.tests.map((t) => join(ROOT, t))], { encoding: "utf8" });
    writeFileSync(path, original.replace(m.from, m.to));
    const mutated = spawnSync(process.execPath, ["--test", ...m.tests.map((t) => join(ROOT, t))], { encoding: "utf8" });
    const failedNames = [...(mutated.stdout || "").matchAll(/^\s*(?:✖|✗|Ô£û)\s+(.+?) \(/gm)].map((x) => x[1]);
    const caught = mutated.status !== 0 && failedNames.some((n) => n.includes(m.expectFailing));
    console.log(`${base.status === 0 ? "baseline green" : "BASELINE RED"} | ${caught ? "mutation CAUGHT" : "MUTATION SURVIVED"} | ${m.name}${caught ? ` (failing: ${failedNames.filter((n) => n.includes(m.expectFailing)).join("; ")})` : ""}`);
    if (!caught || base.status !== 0) survived += 1;
  } finally {
    writeFileSync(path, original);
  }
}
const verify = spawnSync(process.execPath, ["--test", ...[...new Set(SELECTED.flatMap((m) => m.tests))].map((t) => join(ROOT, t))], { encoding: "utf8" });
console.log(`after restoring every file the tests are ${verify.status === 0 ? "green" : "RED"}`);
console.log(survived ? `${survived} safeguard(s) are not covered.` : `all ${SELECTED.length} safeguards are covered by a test that fails when the safeguard is removed.`);
process.exit(survived || verify.status !== 0 ? 1 : 0);
