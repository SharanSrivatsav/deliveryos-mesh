// @ts-check
// Pure analysis over the simulated test records. Code computes, the model only relays or words.
// Every result lists the record ids it used, so a finding can cite them (data-model section 4.2).

/** @typedef {{id: string, testName: string, category: string, status: string, durationMs: number, filePath?: string, failureMessage?: string}} Case */
/** @typedef {{id: string, projectId: string, pipelineRunId: string | null, commitId: string, suite: string, startedAt: string, endedAt: string, results: Case[]}} Run */
/** @typedef {{testRuns: Run[]}} SeedLike */

/** A run's failed cases. @param {Run} run @returns {Case[]} */
export function failedCases(run) {
  return run.results.filter((c) => c.status === "failed");
}

/** Counts per status for one run. @param {Run} run */
export function runSummary(run) {
  const failed = failedCases(run).length;
  return {
    id: run.id,
    projectId: run.projectId,
    commitId: run.commitId,
    pipelineRunId: run.pipelineRunId,
    suite: run.suite,
    startedAt: run.startedAt,
    total: run.results.length,
    failed,
    passed: run.results.length - failed,
    status: failed === 0 ? "passed" : "failed",
  };
}

/** Failed cases grouped by category, with the case ids used.
 * @param {Run} run @returns {{category: string, count: number, caseIds: string[]}[]} */
export function failuresByCategory(run) {
  /** @type {Map<string, string[]>} */
  const groups = new Map();
  for (const c of failedCases(run)) {
    groups.set(c.category, [...(groups.get(c.category) || []), c.id]);
  }
  return [...groups.entries()]
    .map(([category, caseIds]) => ({ category, count: caseIds.length, caseIds }))
    .sort((a, b) => b.count - a.count || a.category.localeCompare(b.category));
}

/** The distinct file paths of the failed cases, with the case ids used.
 * @param {Run} run @returns {{filePath: string, caseIds: string[]}[]} */
export function filesUnderTest(run) {
  /** @type {Map<string, string[]>} */
  const files = new Map();
  for (const c of failedCases(run)) {
    if (c.filePath) {
      files.set(c.filePath, [...(files.get(c.filePath) || []), c.id]);
    }
  }
  return [...files.entries()].map(([filePath, caseIds]) => ({ filePath, caseIds })).sort((a, b) => a.filePath.localeCompare(b.filePath));
}

/** Runs of a project in time order. @param {SeedLike} seed @param {string} projectId @returns {Run[]} */
export function runsOfProject(seed, projectId) {
  return seed.testRuns.filter((r) => r.projectId === projectId).sort((a, b) => a.startedAt.localeCompare(b.startedAt));
}

/**
 * Recurrence: the case failed in at least 3 of the last 4 runs that include it.
 * @param {SeedLike} seed @param {string} testName @param {string} projectId
 * @returns {{testName: string, projectId: string, window: {runId: string, caseId: string, status: string}[], failedCount: number, recurring: boolean}}
 */
export function recurrence(seed, testName, projectId) {
  const rows = [];
  for (const run of runsOfProject(seed, projectId)) {
    const c = run.results.find((x) => x.testName === testName);
    if (c) rows.push({ runId: run.id, caseId: c.id, status: c.status });
  }
  const window = rows.slice(-4);
  const failedCount = window.filter((r) => r.status === "failed").length;
  return { testName, projectId, window, failedCount, recurring: window.length >= 4 && failedCount >= 3 };
}

/**
 * Flakiness: the case both passed and failed on the same commit.
 * @param {SeedLike} seed @param {string} testName @param {string} projectId
 * @returns {{testName: string, projectId: string, commits: {commitId: string, runs: {runId: string, caseId: string, status: string}[]}[], flaky: boolean}}
 */
export function flakiness(seed, testName, projectId) {
  /** @type {Map<string, {runId: string, caseId: string, status: string}[]>} */
  const byCommit = new Map();
  for (const run of runsOfProject(seed, projectId)) {
    const c = run.results.find((x) => x.testName === testName);
    if (c) byCommit.set(run.commitId, [...(byCommit.get(run.commitId) || []), { runId: run.id, caseId: c.id, status: c.status }]);
  }
  const commits = [...byCommit.entries()]
    .filter(([, runs]) => runs.length > 1)
    .map(([commitId, runs]) => ({ commitId, runs }));
  const flaky = commits.some((c) => new Set(c.runs.map((r) => r.status)).size > 1);
  return { testName, projectId, commits, flaky };
}

/** The history of every failed case of a run.
 * @param {SeedLike} seed @param {Run} run */
export function historyOfFailures(seed, run) {
  return failedCases(run).map((c) => ({
    caseId: c.id,
    testName: c.testName,
    recurrence: recurrence(seed, c.testName, run.projectId),
    flakiness: flakiness(seed, c.testName, run.projectId),
  }));
}

/** Runs matching a commit list or a pipeline run id.
 * @param {SeedLike} seed @param {{commitIds?: string[], pipelineRunId?: string}} q @returns {Run[]} */
export function findRuns(seed, q) {
  return seed.testRuns.filter((r) => (q.commitIds || []).includes(r.commitId) || (q.pipelineRunId !== undefined && r.pipelineRunId === q.pipelineRunId));
}

/** The status counts per category over all runs of a project, for the charts.
 * @param {SeedLike} seed @param {string} projectId */
export function failureTrend(seed, projectId) {
  return runsOfProject(seed, projectId).map((r) => ({ runId: r.id, startedAt: r.startedAt, failed: failedCases(r).length, total: r.results.length }));
}
