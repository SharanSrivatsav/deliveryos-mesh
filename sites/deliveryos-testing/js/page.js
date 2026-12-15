// @ts-check
// The page object, exported as App.page. The page's buttons and the assistant's actions call
// the same methods (skill site_actions.md). It holds only view state: nothing here changes data.
import { TestingCore } from "./core.js";

/** The page object. */
export class App {
  static page = {
    /** What the visitor sees now. Read-only copy. */
    getState() {
      return { ...TestingCore.overview(), selectedRunId: App.page.selectedRunId };
    },
    selectedRunId: /** @type {string | null} */ (null),
    /** @param {string} id */
    selectRun(id) {
      const found = TestingCore.runIds().includes(id);
      if (!found) return { ok: false, reason: `No test run ${id} is on record.`, field: "runId" };
      App.page.selectedRunId = id;
      return { ok: true };
    },
    listTestRuns: TestingCore.listTestRuns,
    getTestRun: TestingCore.getTestRun,
    analyzeFailures: TestingCore.analyzeFailures,
    failureHistory: TestingCore.failureHistory,
    findTestRuns: TestingCore.findTestRuns,
    buildEvidenceResponse: TestingCore.buildEvidenceResponse,
  };
}
