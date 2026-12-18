// @ts-check
// The page object, exported as App.page. The page's buttons and the assistant's actions call the same
// methods (skill site_actions.md). It holds only view state: nothing here changes data.
import { RepoCore } from "./core.js";

/** The page object. */
export class App {
  static page = {
    /** What the visitor sees now. Read-only copy. */
    getState() {
      return { ...RepoCore.overview(), selectedPullRequestId: App.page.selectedPullRequestId };
    },
    selectedPullRequestId: /** @type {string | null} */ (null),
    /** @param {string} id */
    selectPullRequest(id) {
      if (!RepoCore.pullRequestIds().includes(id)) return { ok: false, reason: `No pull request ${id} is on record.`, field: "pullRequestId" };
      App.page.selectedPullRequestId = id;
      return { ok: true };
    },
    listPullRequests: RepoCore.listPullRequests,
    getPullRequest: RepoCore.getPullRequest,
    assessPullRequest: RepoCore.assessPullRequest,
    findChangesForCommits: RepoCore.findChangesForCommits,
    findCandidateChanges: RepoCore.findCandidateChanges,
    buildEvidenceResponse: RepoCore.buildEvidenceResponse,
  };
}
