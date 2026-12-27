// @ts-check
// Builds ONE contract response (specs/evidence-contract.md v1.0.0) from structured data.
// Decision RP-D1 (as TS-D1 for Testing): the response is built by code and the model only relays it.
// A model never writes evidence. Every finding cites record ids. Missing evidence goes in limitations.
// causalClaim is set by rule: likely_cause only when a change shares a file with the files named in
// the request. Timing alone gives correlated (AC-repo-site-5.2). Nothing here judges an author.
import { Clock } from "../shared/clock.js";
import { checkContent } from "../shared/contract/content-policy.js";
import { validateRequest, validateResponse } from "../shared/contract/validator.js";
import { anchorOfCommits, candidateChanges, findCommit, findPr, reviewIndicators, sizeIndicators } from "./analysis.js";

export const SITE_ID = "deliveryos-repo";
export const AGENT = "repository_analyst";
/** The capabilities this site publishes, as manifest tags. The first one is what a caller asks for by default. */
export const CAPABILITIES = Object.freeze(["repo.candidate_changes", "repo.pr_risk", "repo.changes_for_commits"]);

const MAX_FINDINGS = 20;
const MAX_RECOMMENDATIONS = 8;
const WINDOW_HOURS = 72;

/** Text from a record, safe to put in a statement. Text the content policy flags is withheld. Single quotes, because
 * a model copies this answer as text and tends to break nested double-quote escapes.
 * @param {string} text @param {string} what */
export function safeQuote(text, what) {
  return checkContent(text).length === 0 ? `'${text}'` : `(${what} withheld by the content policy)`;
}

/** Paths named in the request question, as "files: a, b". Anything that is not a plain repository path is dropped.
 * @param {unknown} question @returns {string[]} */
export function filesFromQuestion(question) {
  const m = /^files:\s*(.+)$/i.exec(typeof question === "string" ? question : "");
  if (!m) return [];
  return [...new Set(m[1].split(",").map((s) => s.trim()).filter((s) => /^[A-Za-z0-9_./-]{3,80}$/.test(s) && !s.includes("..")))].slice(0, 10);
}

/** Collects findings, recommendations and limits for one response. */
class Draft {
  constructor() {
    /** @type {any[]} */ this.findings = [];
    /** @type {any[]} */ this.recommendations = [];
    /** @type {any[]} */ this.limitations = [{ code: "simulated_data", statement: "All commits and pull requests are simulated." }];
    this.withheld = false;
  }

  /** @param {string} statement @param {string} label @param {string} confidence @param {string} evidenceType @param {{entityType: string, entityId: string}[]} refs @param {Record<string, any>} [extra] */
  finding(statement, label, confidence, evidenceType, refs, extra = {}) {
    const id = `fnd_r${String(this.findings.length + 1).padStart(2, "0")}`;
    this.findings.push({
      id, statement: statement.slice(0, 400), label, evidenceType: refs.length ? evidenceType : "none",
      evidenceRefs: refs.slice(0, 10).map((r) => ({ siteId: SITE_ID, entityType: r.entityType, entityId: r.entityId })), confidence, ...extra,
    });
    return id;
  }

  /** @param {string} action @param {string} rationale @param {string[]} ids @param {string} priority @param {string} confidence */
  recommend(action, rationale, ids, priority, confidence) {
    const id = `rec_r${String(this.recommendations.length + 1).padStart(2, "0")}`;
    this.recommendations.push({ id, action, rationale: rationale.slice(0, 400), basedOnFindingIds: ids.slice(0, 10), priority, confidence, advisoryOnly: true, consequential: false });
  }

  /** @param {string} code @param {string} statement */
  limit(code, statement) {
    this.limitations.push({ code, statement: statement.slice(0, 300) });
  }
}

/** @param {Draft} d */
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

/** @param {Record<string, any>} req */
function base(req) {
  const now = Math.max(Clock.now().getTime(), Date.parse(req.timestamp));
  return {
    contractVersion: "1.0.0", messageType: "response", requestId: req.requestId, correlationId: req.correlationId, incidentId: req.incidentId,
    responder: { siteId: SITE_ID, agent: AGENT }, authoredBy: "peer_agent", durationMs: 0, errors: [], timestamp: new Date(now).toISOString(), simulated: true,
  };
}

/** @param {Record<string, any>} req @param {string} code @param {string} message */
function failed(req, code, message) {
  return {
    ...base(req), status: "failed", findings: [], recommendations: [], limitations: [{ code: "simulated_data", statement: "All commits and pull requests are simulated." }],
    errors: [{ code, message: message.slice(0, 240), retryable: false }], truncation: { truncated: false, fields: [] },
  };
}

/** @param {any} pr @returns {{entityType: string, entityId: string}[]} */
const prRefs = (pr) => [{ entityType: "pull_request", entityId: pr.id }, ...pr.commitIds.slice(0, 9).map((/** @type {string} */ id) => ({ entityType: "commit", entityId: id }))];

/** Facts about the requested commits. @param {Draft} d @param {any} seed @param {string[]} commitIds */
function describeCommits(d, seed, commitIds) {
  /** @type {string[]} */ const ids = [];
  for (const id of commitIds) {
    const c = findCommit(seed, id);
    if (!c) { d.limit("missing_data", `Commit ${id} is not on record.`); continue; }
    const pr = c.pullRequestId ? findPr(seed, c.pullRequestId) : null;
    const msg = safeQuote(c.message, "commit message");
    if (msg.startsWith("(")) d.withheld = true;
    const where = pr ? `belongs to ${pr.id} ${safeQuote(pr.title, "title")} (${pr.status})` : "is not part of a pull request";
    ids.push(d.finding(`Commit ${c.id} by ${c.authorMemberId}, ${msg}, ${where}.`, "VERIFIED_FACT", "high", "commit", [{ entityType: "commit", entityId: c.id }, ...(pr ? [{ entityType: "pull_request", entityId: pr.id }] : [])]));
  }
  return ids;
}

/** @param {Draft} d @param {any} seed @param {Record<string, any>} req */
function candidateResponse(d, seed, req) {
  const commitIds = (req.input.commitIds || []).filter((/** @type {string} */ id) => findCommit(seed, id));
  if (!commitIds.length) return false;
  const anchor = /** @type {{iso: string, basis: string}} */ (anchorOfCommits(seed, commitIds));
  const projectId = findCommit(seed, commitIds[0]).projectId;
  const files = filesFromQuestion(req.input.question);
  const facts = describeCommits(d, seed, commitIds.slice(0, 3));
  const found = candidateChanges(seed, { projectId, anchorIso: anchor.iso, windowHours: WINDOW_HOURS, files });
  /** @type {string[]} */ const likely = [];
  /** @type {string[]} */ const timing = [];
  for (const c of found.slice(0, 8)) {
    const pr = /** @type {any} */ (findPr(seed, c.pullRequestId));
    const when = anchor.basis === `merge of ${c.pullRequestId}` ? "with the requested commit" : c.hoursBeforeAnchor === 0 ? `at the ${anchor.basis}` : `${c.hoursBeforeAnchor} hours before the ${anchor.basis}`;
    const title = safeQuote(c.title, "title");
    if (title.startsWith("(")) d.withheld = true;
    const shape = `${c.pullRequestId} ${title} was merged ${when} and changes ${c.files.length} file(s).`;
    if (c.overlap.count > 0) {
      likely.push(d.finding(`${shape} It changes ${c.overlap.count} of the ${c.overlap.givenFileCount} file(s) named in the request (${c.overlap.shared.join(", ")}). Shared files support a causal reading. They do not prove one.`, "AGENT_FINDING", "medium", "pull_request", prRefs(pr), { causalClaim: "likely_cause" }));
    } else {
      timing.push(d.finding(`${shape} ${files.length ? "It shares no file with the files named in the request, so it is only seen together with the failure in time." : "Only its timing is known."}`, "AGENT_FINDING", "low", "pull_request", prRefs(pr), { causalClaim: "correlated" }));
    }
  }
  if (!found.length) d.limit("missing_data", `No pull request of ${projectId} was merged in the ${WINDOW_HOURS} hours before the ${anchor.basis}.`);
  if (!files.length) d.limit("missing_data", "No file list was named in the request, so file overlap was not computed. Every change is reported as correlated by timing only.");
  if (found.length > 8) d.limit("truncated", `Only the 8 nearest of ${found.length} candidate changes are listed.`);
  if (likely.length) d.recommend("investigate", "Compare the shared files in the listed pull requests with the failing component, starting with the pull request that shares the most files.", likely, "high", "medium");
  else if (timing.length) d.recommend("investigate", "Timing alone does not show a cause. Name the failing files in the request to test the nearest pull requests against them.", timing.slice(0, 3), "normal", "low");
  else if (facts.length) d.recommend("monitor", "No candidate change was found in the window. Watch the next change to this project.", facts.slice(0, 1), "low", "low");
  return true;
}

/** @param {Draft} d @param {any} seed @param {Record<string, any>} req */
function riskResponse(d, seed, req) {
  /** @type {string[]} */ let ids = req.input.pullRequestIds || [];
  if (!ids.length) ids = [...new Set((req.input.commitIds || []).map((/** @type {string} */ id) => (findCommit(seed, id) || {}).pullRequestId).filter(Boolean))];
  let prs = ids.map((id) => findPr(seed, id)).filter(Boolean);
  if (!prs.length && !(req.input.pullRequestIds || []).length && !(req.input.commitIds || []).length && req.input.projectId) {
    // A caller that names no pull request and no commit gets the open pull requests of the project, and is told so.
    prs = seed.pullRequests.filter((/** @type {any} */ p) => p.projectId === req.input.projectId && p.status === "open");
    if (prs.length) d.limit("missing_data", `No pull request was named, so the open pull requests of ${req.input.projectId} were assessed (${prs.length}).`);
  }
  if (!prs.length) return false;
  /** @type {string[]} */ const flagged = [];
  for (const pr of prs.slice(0, 3)) {
    const s = sizeIndicators(pr);
    const r = reviewIndicators(pr, seed.simulatedNow);
    const refs = [{ entityType: "pull_request", entityId: pr.id }];
    const title = safeQuote(pr.title, "title");
    if (title.startsWith("(")) d.withheld = true;
    d.finding(`${pr.id} ${title} changes ${s.linesChanged} lines in ${s.filesChanged} files, a ${s.band} change (${s.thresholds}).`, "VERIFIED_FACT", "high", "pull_request", refs);
    d.finding(`${pr.id} is ${pr.status}, review state ${r.reviewState}${r.ageDays !== null ? `, open ${r.ageDays} days, last review activity ${r.daysSinceLastReviewActivity} days ago` : ""}.`, "VERIFIED_FACT", "high", "pull_request", refs);
    if (r.stale) flagged.push(d.finding(`${pr.id} is stale: ${r.rule}. This is a rule applied to the dates above, not a judgement of the author.`, "AGENT_FINDING", "medium", "pull_request", refs, { causalClaim: "none" }));
    else if (s.band === "large") flagged.push(d.finding(`${pr.id} is large (${s.thresholds}). Large changes are harder to review.`, "AGENT_FINDING", "medium", "pull_request", refs, { causalClaim: "none" }));
  }
  if (flagged.length) d.recommend("investigate", "Ask for the pull request to be split or reviewed again. This is advice about the change, not about the author.", flagged, "normal", "medium");
  return true;
}

/** @param {Draft} d @param {any} seed @param {Record<string, any>} req */
function changesResponse(d, seed, req) {
  const ids = (req.input.commitIds || []).slice(0, 10);
  if (!ids.length) return false;
  const facts = describeCommits(d, seed, ids);
  return facts.length > 0;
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
    const d = new Draft();
    const handler = { "repo.candidate_changes": candidateResponse, "repo.pr_risk": riskResponse, "repo.changes_for_commits": changesResponse }[/** @type {"repo.candidate_changes"} */ (cap)];
    if (!handler(d, seed, req)) {
      response = failed(req, "data_unavailable", "No commit or pull request on record matches the request.");
    } else {
      if (d.withheld) d.limit("not_verified", "A commit message or title matched the content policy and was withheld. The record itself is unchanged.");
      const fields = fit(d);
      response = {
        ...base(req), status: d.limitations.length > 1 || fields.length ? "partial" : "success",
        findings: d.findings, recommendations: d.recommendations, limitations: d.limitations, errors: [],
        truncation: { truncated: fields.length > 0, fields },
      };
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
