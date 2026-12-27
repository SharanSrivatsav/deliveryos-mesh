// @ts-check
// The Testing site's operations over its simulated data. No DOM, no storage, no page state,
// so the page, the assistant's actions and the bridge (a hidden frame with no page) all call
// the same code. Operations refuse bad input by returning {ok: false, reason, field}.
import { SEED } from "../data/seed.js";
import {
  failedCases, failureTrend, failuresByCategory, filesUnderTest, findRuns, flakiness, historyOfFailures,
  recurrence, runSummary, runsOfProject,
} from "./analysis.js";
import { answerRequest, CAPABILITIES } from "./evidence.js";

/** All operations. Methods are static, as in the official examples. */
export class TestingCore {
  static SEED = SEED;
  static LABEL = SEED.dataLabel;

  /** Ids a model may use, so it cannot invent records. @returns {string[]} */
  static runIds() {
    return SEED.testRuns.map((r) => r.id);
  }

  /** @returns {string[]} distinct test names, sorted */
  static testNames() {
    return [...new Set(SEED.testRuns.flatMap((r) => r.results.map((c) => c.testName)))].sort();
  }

  /** @returns {string[]} */
  static projectIds() {
    return SEED.projects.map((p) => p.id);
  }

  /** @returns {string[]} */
  static commitIds() {
    return [...new Set(SEED.testRuns.map((r) => r.commitId))].sort();
  }

  /** What the site holds and how to ask for it. Changes nothing. */
  static overview() {
    return {
      simulated: true,
      dataLabel: SEED.dataLabel,
      simulatedNow: SEED.simulatedNow,
      projects: SEED.projects,
      capabilities: CAPABILITIES,
      runCount: SEED.testRuns.length,
      runs: SEED.testRuns.map(runSummary),
    };
  }

  /** @param {{projectId?: string}} [args] */
  static listTestRuns(args = {}) {
    const runs = args.projectId ? runsOfProject(SEED, args.projectId) : SEED.testRuns;
    return { ok: true, simulated: true, runs: runs.map(runSummary) };
  }

  /** @param {{runId: string}} args */
  static getTestRun(args) {
    const run = SEED.testRuns.find((r) => r.id === args.runId);
    if (!run) return { ok: false, reason: `No test run ${args.runId} is on record.`, field: "runId" };
    return { ok: true, simulated: true, summary: runSummary(run), cases: run.results };
  }

  /** @param {{runId: string}} args */
  static analyzeFailures(args) {
    const run = SEED.testRuns.find((r) => r.id === args.runId);
    if (!run) return { ok: false, reason: `No test run ${args.runId} is on record.`, field: "runId" };
    return {
      ok: true,
      simulated: true,
      summary: runSummary(run),
      failedCaseIds: failedCases(run).map((c) => c.id),
      byCategory: failuresByCategory(run),
      filesUnderTest: filesUnderTest(run),
      history: historyOfFailures(SEED, run),
    };
  }

  /** @param {{testName: string, projectId: string}} args */
  static failureHistory(args) {
    if (!TestingCore.projectIds().includes(args.projectId)) return { ok: false, reason: `Unknown project ${args.projectId}.`, field: "projectId" };
    return { ok: true, simulated: true, recurrence: recurrence(SEED, args.testName, args.projectId), flakiness: flakiness(SEED, args.testName, args.projectId) };
  }

  /** @param {{commitIds?: string[], pipelineRunId?: string}} args */
  static findTestRuns(args) {
    if (!args.commitIds && !args.pipelineRunId) return { ok: false, reason: "Give commitIds or a pipelineRunId.", field: "commitIds" };
    return { ok: true, simulated: true, runs: findRuns(SEED, args).map(runSummary) };
  }

  /**
   * Build the contract response for a request. It goes to the calling site as private data (sly_data),
   * so no model copies it (decision XS-D6). The request arrives the same way when the caller sends it.
   * @param {{request: string}} args
   * @param {{slyData?: Record<string, unknown>}} [context]
   */
  static buildEvidenceResponse(args, context) {
    const sent = context?.slyData?.evidence_request;
    const request = typeof sent === "string" && sent.includes('"capability":"testing.') ? sent : args.request;
    const result = answerRequest(SEED, request);
    if (!result.ok) return { ok: false, reason: result.reason, field: "request" };
    return {
      ok: true, simulated: true,
      reply: "Evidence sent to the calling site.",
      instruction: "Reply with exactly the value of reply and nothing else.",
      sly_data: { evidence_testing: result.text },
    };
  }

  /** The pass and fail trend of one project, for the chart. @param {string} projectId */
  static trend(projectId) {
    return failureTrend(SEED, projectId);
  }
}
