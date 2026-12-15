// @ts-check
// Builds ONE contract response (specs/evidence-contract.md v1.0.0) from structured data.
// Decision TS-D1: the response is built by code, and the model only relays it. A model never
// writes evidence. Every finding cites record ids. Missing evidence goes in limitations.
import { Clock } from "../shared/clock.js";
import { checkContent } from "../shared/contract/content-policy.js";
import { validateRequest, validateResponse } from "../shared/contract/validator.js";
import { failedCases, failuresByCategory, filesUnderTest, findRuns, historyOfFailures, runSummary } from "./analysis.js";

export const SITE_ID = "deliveryos-testing";
export const AGENT = "quality_analyst";
/** The capabilities this site publishes (open item O-1: published as manifest tags). */
export const CAPABILITIES = Object.freeze(["testing.analyze_failures", "testing.failure_history", "testing.runs_for_change"]);

const MAX_FINDINGS = 20;
const MAX_RECOMMENDATIONS = 8;

/** A test name safe to put in a statement. A name the content policy flags is withheld.
 * @param {{id: string, testName: string}} c */
function nameOf(c) {
  return checkContent(c.testName).length === 0 ? c.testName : `case ${c.id} (name withheld by the content policy)`;
}

/** Collects findings, recommendations and limits for one response. */
class Draft {
  constructor() {
    /** @type {any[]} */ this.findings = [];
    /** @type {any[]} */ this.recommendations = [];
    /** @type {any[]} */ this.limitations = [{ code: "simulated_data", statement: "All test runs and results are simulated." }];
    this.withheld = false;
  }

  /** @param {string} statement @param {string} label @param {string} confidence @param {{entityType: string, entityId: string}[]} refs @param {Record<string, any>} [extra] */
  finding(statement, label, confidence, refs, extra = {}) {
    const id = `fnd_t${String(this.findings.length + 1).padStart(2, "0")}`;
    this.findings.push({
      id,
      statement: statement.slice(0, 400),
      label,
      evidenceType: refs.length ? "test_result" : "none",
      evidenceRefs: refs.slice(0, 10).map((r) => ({ siteId: SITE_ID, entityType: r.entityType, entityId: r.entityId })),
      confidence,
      ...extra,
    });
    return id;
  }

  /** @param {string} action @param {string} rationale @param {string[]} ids @param {string} priority @param {string} confidence */
  recommend(action, rationale, ids, priority, confidence) {
    const id = `rec_t${String(this.recommendations.length + 1).padStart(2, "0")}`;
    this.recommendations.push({
      id, action, rationale: rationale.slice(0, 400), basedOnFindingIds: ids.slice(0, 10), priority, confidence,
      advisoryOnly: true, consequential: false,
    });
  }

  /** @param {string} code @param {string} statement */
  limit(code, statement) {
    this.limitations.push({ code, statement: statement.slice(0, 300) });
  }
}

/** The runs a request points at. @param {any} seed @param {Record<string, any>} input */
function targetRuns(seed, input) {
  const byId = (input.testRunIds || []).map((/** @type {string} */ id) => seed.testRuns.find((/** @type {any} */ r) => r.id === id)).filter(Boolean);
  if (byId.length) return byId;
  if (input.pipelineRunId || input.commitIds) return findRuns(seed, { commitIds: input.commitIds, pipelineRunId: input.pipelineRunId });
  return [];
}

/** @param {Draft} d @param {any} run */
function describeRun(d, run) {
  const s = runSummary(run);
  const ref = [{ entityType: "test_run", entityId: run.id }];
  const refs = failedCases(run).slice(0, 9).map((c) => ({ entityType: "test_case_result", entityId: c.id }));
  const ids = [];
  ids.push(d.finding(`${s.failed} of ${s.total} test cases failed in test run ${run.id} (${run.suite}, commit ${run.commitId}).`, "VERIFIED_FACT", "high", s.failed ? [...ref, ...refs].slice(0, 10) : ref));
  return ids;
}

/** @param {Draft} d @param {any} run */
function describeFailures(d, run) {
  /** @type {string[]} */ const ids = [];
  for (const g of failuresByCategory(run)) {
    ids.push(d.finding(`In ${run.id}, ${g.count} failed case(s) are in the ${g.category.replace("_", " ")} category.`, "VERIFIED_FACT", "high", g.caseIds.map((id) => ({ entityType: "test_case_result", entityId: id }))));
  }
  const files = filesUnderTest(run);
  if (files.length) {
    ids.push(d.finding(`The failed cases in ${run.id} exercise ${files.length} source file(s): ${files.map((f) => f.filePath).join(", ")}.`, "VERIFIED_FACT", "high", files.flatMap((f) => f.caseIds).slice(0, 10).map((id) => ({ entityType: "test_case_result", entityId: id }))));
  }
  return ids;
}

/** @param {Draft} d @param {any} seed @param {any} run */
function describeHistory(d, seed, run) {
  /** @type {string[]} */ const ids = [];
  const byCase = new Map(run.results.map((/** @type {any} */ c) => [c.id, c]));
  for (const h of historyOfFailures(seed, run)) {
    const c = /** @type {any} */ (byCase.get(h.caseId));
    const name = nameOf(c);
    if (name !== c.testName) d.withheld = true;
    const refs = h.recurrence.window.map((w) => ({ entityType: "test_case_result", entityId: w.caseId }));
    if (h.recurrence.recurring) {
      ids.push(d.finding(`${name} failed in ${h.recurrence.failedCount} of the last ${h.recurrence.window.length} runs of ${run.projectId}, so it recurs.`, "AGENT_FINDING", "medium", refs));
    }
    if (h.flakiness.flaky) {
      const fr = h.flakiness.commits.flatMap((x) => x.runs).map((x) => ({ entityType: "test_case_result", entityId: x.caseId }));
      ids.push(d.finding(`${name} both passed and failed on the same commit, which points to a flaky test rather than a regression.`, "AGENT_FINDING", "low", fr));
    }
  }
  return ids;
}

/** Keep the response inside the contract limits and declare what was left out.
 * @param {Draft} d */
function fit(d) {
  /** @type {{path: string, omittedCount: number}[]} */ const fields = [];
  if (d.findings.length > MAX_FINDINGS) {
    fields.push({ path: "/findings", omittedCount: d.findings.length - MAX_FINDINGS });
    d.findings = d.findings.slice(0, MAX_FINDINGS);
    const kept = new Set(d.findings.map((f) => f.id));
    d.recommendations = d.recommendations.filter((r) => r.basedOnFindingIds.every((/** @type {string} */ i) => kept.has(i)));
  }
  if (d.recommendations.length > MAX_RECOMMENDATIONS) {
    fields.push({ path: "/recommendations", omittedCount: d.recommendations.length - MAX_RECOMMENDATIONS });
    d.recommendations = d.recommendations.slice(0, MAX_RECOMMENDATIONS);
  }
  if (fields.length) d.limit("truncated", "Some findings or recommendations were left out to fit the size limits.");
  return fields;
}

/** @param {Record<string, any>} req @param {string} code @param {string} message */
function failed(req, code, message) {
  return {
    ...base(req), status: "failed", findings: [], recommendations: [], limitations: [{ code: "simulated_data", statement: "All test runs and results are simulated." }],
    errors: [{ code, message: message.slice(0, 240), retryable: false }], truncation: { truncated: false, fields: [] },
  };
}

/** @param {Record<string, any>} req */
function base(req) {
  const now = Math.max(Clock.now().getTime(), Date.parse(req.timestamp));
  return {
    contractVersion: "1.0.0", messageType: "response", requestId: req.requestId, correlationId: req.correlationId, incidentId: req.incidentId,
    responder: { siteId: SITE_ID, agent: AGENT }, authoredBy: "peer_agent", durationMs: 0, errors: [], timestamp: new Date(now).toISOString(), simulated: true,
  };
}

/**
 * Answer a request. Returns the response object and its text, or a reason for refusing.
 * @param {any} seed
 * @param {string} requestText the request exactly as received
 * @returns {{ok: true, response: Record<string, any>, text: string} | {ok: false, reason: string}}
 */
export function answerRequest(seed, requestText) {
  const started = typeof performance !== "undefined" ? performance.now() : 0;
  const checked = validateRequest(requestText);
  if (!checked.ok) return { ok: false, reason: `The request was refused (${checked.code}): ${checked.reason}` };
  const req = checked.value;
  const cap = req.capability;
  let response;
  if (!CAPABILITIES.includes(cap)) {
    response = failed(req, "unsupported_capability", `This site does not publish ${cap}.`);
  } else {
    const runs = targetRuns(seed, req.input);
    if (runs.length === 0) {
      response = failed(req, "data_unavailable", "No test run on record matches the request.");
    } else {
      response = compose(seed, req, runs.slice(0, 3));
    }
  }
  const elapsed = typeof performance !== "undefined" ? Math.round(performance.now() - started) : 0;
  response.durationMs = Math.max(0, Math.min(120000, elapsed));
  const text = JSON.stringify(response);
  const self = validateResponse(text, {
    request: { requestId: req.requestId, correlationId: req.correlationId, incidentId: req.incidentId, capability: cap, timestamp: req.timestamp },
    expectedSiteId: SITE_ID,
    nowMs: Date.now() + 60000,
  });
  if (!self.ok) return { ok: false, reason: `Internal check failed (${self.code}): ${self.reason}` };
  return { ok: true, response, text };
}

/** @param {any} seed @param {Record<string, any>} req @param {any[]} runs */
function compose(seed, req, runs) {
  const d = new Draft();
  const cap = req.capability;
  /** @type {string[]} */ let strong = [];
  for (const run of runs) {
    const head = describeRun(d, run);
    if (cap === "testing.runs_for_change") {
      strong = strong.concat(head);
      continue;
    }
    const failures = failedCases(run).length ? describeFailures(d, run) : [];
    const history = failedCases(run).length ? describeHistory(d, seed, run) : [];
    strong = strong.concat(failures.length ? failures : head, history);
    if (!failedCases(run).length) d.limit("out_of_scope", `Run ${run.id} has no failures, so there is nothing to analyse.`);
  }
  for (const c of req.input.commitIds || []) {
    if (!runs.some((r) => r.commitId === c)) d.limit("missing_data", `No test run on record for commit ${c}.`);
  }
  if (d.withheld) d.limit("not_verified", "One test name matched the content policy and was withheld. Its status still comes from the result record.");
  if (runs.length === 3 && (req.input.testRunIds || []).length > 3) d.limit("truncated", "Only the first 3 requested runs were analysed.");
  if (d.findings.some((f) => f.label === "AGENT_FINDING")) {
    const ids = d.findings.filter((f) => f.label === "AGENT_FINDING").slice(0, 3).map((f) => f.id);
    d.recommend("investigate", "Compare the commits between the last passing run and this one for the files listed in the findings.", ids, "high", "medium");
  } else if (strong.length) {
    d.recommend("monitor", "No recurring or flaky pattern was found in the records. Watch the next run.", strong.slice(0, 1), "normal", "medium");
  }
  const fields = fit(d);
  return {
    ...base(req), status: d.limitations.length > 1 || fields.length ? "partial" : "success",
    findings: d.findings, recommendations: d.recommendations, limitations: d.limitations, errors: [],
    truncation: { truncated: fields.length > 0, fields },
  };
}
