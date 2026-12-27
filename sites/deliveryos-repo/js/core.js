// @ts-check
// The Repo site's operations over its simulated data. No DOM, no storage, no page state, so the page,
// the assistant's actions and the bridge (a hidden frame with no page) all call the same code.
// Operations refuse bad input by returning {ok: false, reason, field}. Every operation only reads.
// Commit messages and titles reach a model only after the content policy: a flagged one is withheld.
import { SEED } from "../data/seed.js";
import { checkContent } from "../shared/contract/content-policy.js";
import { anchorOfCommits, candidateChanges, filesOfPr, findCommit, findPr, reviewIndicators, sizeIndicators } from "./analysis.js";
import { answerRequest, CAPABILITIES, filesFromQuestion } from "./evidence.js";

const WITHHELD = "(text withheld from the assistant: flagged by the content policy)";
/** @param {string} text */
const forModel = (text) => (checkContent(text).length === 0 ? text : WITHHELD);
const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?Z$/;
const PATH = /^[A-Za-z0-9_./-]{3,80}$/;

/** @param {any} pr */
function prSummary(pr) {
  return { id: pr.id, projectId: pr.projectId, title: forModel(pr.title), authorMemberId: pr.authorMemberId, status: pr.status, reviewState: pr.reviewState, openedAt: pr.openedAt, mergedAt: pr.mergedAt, taskId: pr.taskId, commitCount: pr.commitIds.length, linesChanged: pr.linesChanged, filesChanged: pr.filesChanged };
}

/** All operations. Methods are static, as in the official examples. */
export class RepoCore {
  static SEED = SEED;
  static LABEL = SEED.dataLabel;

  /** @returns {string[]} */ static pullRequestIds() { return SEED.pullRequests.map((/** @type {any} */ p) => p.id); }
  /** @returns {string[]} */ static commitIds() { return SEED.commits.map((/** @type {any} */ c) => c.id); }
  /** @returns {string[]} */ static projectIds() { return SEED.projects.map((/** @type {any} */ p) => p.id); }

  /** What the site holds and how to ask for it. Changes nothing. */
  static overview() {
    return { simulated: true, dataLabel: SEED.dataLabel, simulatedNow: SEED.simulatedNow, projects: SEED.projects, capabilities: CAPABILITIES, pullRequestCount: SEED.pullRequests.length, commitCount: SEED.commits.length };
  }

  /** @param {{projectId?: string}} [args] */
  static listPullRequests(args = {}) {
    if (args.projectId && !RepoCore.projectIds().includes(args.projectId)) return { ok: false, reason: `Unknown project ${args.projectId}.`, field: "projectId" };
    const list = SEED.pullRequests.filter((/** @type {any} */ p) => !args.projectId || p.projectId === args.projectId);
    return { ok: true, simulated: true, pullRequests: list.map(prSummary) };
  }

  /** @param {{pullRequestId: string}} args */
  static getPullRequest(args) {
    const pr = findPr(SEED, args.pullRequestId);
    if (!pr) return { ok: false, reason: `No pull request ${args.pullRequestId} is on record.`, field: "pullRequestId" };
    return {
      ok: true, simulated: true, pullRequest: prSummary(pr), files: filesOfPr(SEED, pr),
      commits: pr.commitIds.map((/** @type {string} */ id) => { const c = findCommit(SEED, id); return { id, authorMemberId: c.authorMemberId, committedAt: c.committedAt, message: forModel(c.message), filesChanged: c.filesChanged }; }),
    };
  }

  /** @param {{pullRequestId: string}} args */
  static assessPullRequest(args) {
    const pr = findPr(SEED, args.pullRequestId);
    if (!pr) return { ok: false, reason: `No pull request ${args.pullRequestId} is on record.`, field: "pullRequestId" };
    return { ok: true, simulated: true, pullRequestId: pr.id, size: sizeIndicators(pr), review: reviewIndicators(pr, SEED.simulatedNow), inputs: { openedAt: pr.openedAt, firstReviewAt: pr.firstReviewAt, lastReviewAt: pr.lastReviewAt, simulatedNow: SEED.simulatedNow } };
  }

  /** @param {{commitIds: string[]}} args */
  static findChangesForCommits(args) {
    const ids = Array.isArray(args.commitIds) ? args.commitIds : [];
    if (!ids.length) return { ok: false, reason: "Give at least one commit id.", field: "commitIds" };
    const out = ids.map((id) => {
      const c = findCommit(SEED, id);
      if (!c) return { commitId: id, found: false };
      const pr = c.pullRequestId ? findPr(SEED, c.pullRequestId) : null;
      return { commitId: id, found: true, authorMemberId: c.authorMemberId, committedAt: c.committedAt, message: forModel(c.message), filesChanged: c.filesChanged, pullRequest: pr ? prSummary(pr) : null };
    });
    return { ok: true, simulated: true, changes: out };
  }

  /**
   * Merged pull requests before a time, with timing and file overlap. Overlap is a count of shared files. It decides nothing.
   * @param {{projectId: string, commitIds?: string[], deployedAt?: string, windowHours?: number, files?: string[]}} args
   */
  static findCandidateChanges(args) {
    if (!RepoCore.projectIds().includes(args.projectId)) return { ok: false, reason: `Unknown project ${args.projectId}.`, field: "projectId" };
    const windowHours = args.windowHours === undefined ? 72 : args.windowHours;
    if (!Number.isInteger(windowHours) || windowHours < 1 || windowHours > 168) return { ok: false, reason: "windowHours must be a whole number from 1 to 168.", field: "windowHours" };
    const files = Array.isArray(args.files) ? args.files : [];
    if (files.length > 10 || files.some((f) => typeof f !== "string" || !PATH.test(f) || f.includes(".."))) return { ok: false, reason: "files must be at most 10 plain repository paths such as src/invoice/totals.js.", field: "files" };
    let anchor;
    if (args.deployedAt !== undefined) {
      if (typeof args.deployedAt !== "string" || !ISO.test(args.deployedAt) || Number.isNaN(Date.parse(args.deployedAt))) return { ok: false, reason: "deployedAt must be a UTC time such as 2026-12-08T16:40:00Z.", field: "deployedAt" };
      anchor = { iso: new Date(args.deployedAt).toISOString(), basis: "the given time" };
    } else if (Array.isArray(args.commitIds) && args.commitIds.length) {
      anchor = anchorOfCommits(SEED, args.commitIds);
      if (!anchor) return { ok: false, reason: "None of the commit ids is on record.", field: "commitIds" };
    } else return { ok: false, reason: "Give deployedAt or commitIds, so the search has a time to count back from.", field: "deployedAt" };
    const found = candidateChanges(SEED, { projectId: args.projectId, anchorIso: anchor.iso, windowHours, files });
    return {
      ok: true, simulated: true, anchor, windowHours, filesGiven: files,
      note: "Overlap counts shared files. It does not show cause. Timing alone is not evidence of cause.",
      candidates: found.map((c) => ({ ...c, title: forModel(c.title) })),
    };
  }

  /**
   * Build the contract response for a request. It goes to the calling site as private data (sly_data),
   * so no model copies it (decision XS-D6). The request arrives the same way when the caller sends it.
   * @param {{request: string}} args
   * @param {{slyData?: Record<string, unknown>}} [context]
   */
  static buildEvidenceResponse(args, context) {
    const sent = context?.slyData?.evidence_request;
    const request = typeof sent === "string" && sent.includes('"capability":"repo.') ? sent : args.request;
    const result = answerRequest(SEED, request);
    if (!result.ok) return { ok: false, reason: result.reason, field: "request" };
    return {
      ok: true, simulated: true,
      reply: "Evidence sent to the calling site.",
      instruction: "Reply with exactly the value of reply and nothing else.",
      sly_data: { evidence_repo: result.text },
    };
  }

  /** Files named in a question, for the page. @param {string} q */
  static filesIn(q) { return filesFromQuestion(q); }
}
