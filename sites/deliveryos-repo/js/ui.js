// @ts-check
// The page's views. Strings from the data are set with textContent only (SEC-02).
// If anything here fails, the page shows a visible banner and the rest keeps working (SEC-30).
import { App } from "./page.js";
import { RepoCore } from "./core.js";
import { Clock } from "../shared/clock.js";
import { checkContent } from "../shared/contract/content-policy.js";
import { clear, el, table } from "../shared/ui/dom.js";
import { filesOfPr, findCommit, reviewIndicators, sizeIndicators } from "./analysis.js";

/** Builds and updates the page. */
class Views {
  /** @type {string} */ static project = "ALL";

  /** @param {string} id @returns {HTMLElement} */
  static $(id) {
    const node = document.getElementById(id);
    if (!node) throw new Error(`The page has no element #${id}.`);
    return node;
  }

  /** Show a visible banner. @param {string} message */
  static banner(message) {
    const b = Views.$("dm-error");
    b.textContent = message;
    b.hidden = false;
  }

  /** @param {string} iso */
  static when(iso) {
    return Clock.formatDateTime(iso);
  }

  /** @param {string} text @param {boolean} [warn] */
  static chip(text, warn = false) {
    return el(document, "span", { class: warn ? "dm-chip dm-flag" : "dm-chip", text });
  }

  /** Raw text from a record, plus a visible flag when the content policy would withhold it. @param {string} text */
  static untrusted(text) {
    const box = el(document, "span", { text });
    if (checkContent(text).length) {
      box.append(document.createTextNode(" "), Views.chip("flagged: reads like an instruction to an AI, not passed to the assistant", true));
    }
    return box;
  }

  static renderFilter() {
    const select = /** @type {HTMLSelectElement} */ (Views.$("project-filter"));
    clear(select);
    select.append(el(document, "option", { text: "All projects", attrs: { value: "ALL" } }));
    for (const p of RepoCore.SEED.projects) select.append(el(document, "option", { text: `${p.name} (${p.id})`, attrs: { value: p.id } }));
    select.addEventListener("change", () => {
      Views.project = select.value;
      Views.renderPulls();
      Views.renderCommits();
      Views.renderRisk();
    });
  }

  static renderPulls() {
    const host = Views.$("pulls-table");
    clear(host);
    const prs = RepoCore.SEED.pullRequests.filter((/** @type {any} */ p) => Views.project === "ALL" || p.projectId === Views.project);
    if (prs.length === 0) {
      host.append(el(document, "p", { text: "No pull requests on record for this project. Pick another project or All projects." }));
      return;
    }
    const rows = prs.map((/** @type {any} */ p) => {
      const open = el(document, "button", { text: "Open", attrs: { type: "button", "aria-label": `Open pull request ${p.id}` } });
      open.addEventListener("click", () => Views.openPull(p.id));
      const size = sizeIndicators(p);
      const rev = reviewIndicators(p, RepoCore.SEED.simulatedNow);
      return [p.id, Views.untrusted(p.title), p.projectId, p.status, p.reviewState.replace("_", " "), `${p.linesChanged} lines, ${p.filesChanged} files (${size.band})`, rev.stale ? "stale" : "", p.taskId || "", open];
    });
    host.append(el(document, "div", { class: "dm-scroll" }, [table(document, `${prs.length} simulated pull requests. Times are UTC.`, ["Pull request", "Title", "Project", "Status", "Review", "Size", "Stale", "Task", ""], rows)]));
  }

  /** @param {string} id */
  static openPull(id) {
    const sel = App.page.selectPullRequest(id);
    const host = Views.$("pull-detail");
    clear(host);
    if (!sel.ok) {
      host.append(el(document, "p", { class: "dm-error", text: `${sel.reason} Pick a pull request from the table.` }));
      return;
    }
    const pr = /** @type {any} */ (RepoCore.SEED.pullRequests.find((/** @type {any} */ p) => p.id === id));
    const size = sizeIndicators(pr);
    const rev = reviewIndicators(pr, RepoCore.SEED.simulatedNow);
    host.append(el(document, "h3", { text: `Pull request ${id}`, attrs: { tabindex: "-1" } }));
    host.append(el(document, "p", { class: "dm-note", text: `Opened ${Views.when(pr.openedAt)}${pr.mergedAt ? `, merged ${Views.when(pr.mergedAt)}` : ", not merged"}. Author ${pr.authorMemberId}. Simulated data.` }));
    host.append(table(document, "Indicators with their inputs.", ["Indicator", "Value", "Inputs and rule"], [
      ["Size", size.band, `${size.linesChanged} lines, ${size.filesChanged} files. ${size.thresholds}.`],
      ["Review state", rev.reviewState, `first review ${pr.firstReviewAt ? Views.when(pr.firstReviewAt) : "none"}, last review activity ${pr.lastReviewAt ? Views.when(pr.lastReviewAt) : "none"}`],
      ["Stale", rev.stale ? "yes" : "no", `${rev.ageDays === null ? "not open" : `open ${rev.ageDays} days, last activity ${rev.daysSinceLastReviewActivity} days ago`}. ${rev.rule}.`],
    ]));
    host.append(el(document, "h3", { text: "Commits and files" }));
    const rows = pr.commitIds.map((/** @type {string} */ cid) => {
      const c = findCommit(RepoCore.SEED, cid);
      return [c.id, Views.untrusted(c.message), c.authorMemberId, Views.when(c.committedAt), c.filesChanged.join(", ")];
    });
    host.append(el(document, "div", { class: "dm-scroll" }, [table(document, `Files touched by this pull request: ${filesOfPr(RepoCore.SEED, pr).join(", ") || "none"}.`, ["Commit", "Message", "Author", "Committed", "Files"], rows)]));
    host.querySelector("h3")?.focus();
  }

  static renderCommits() {
    const host = Views.$("commits-table");
    clear(host);
    const list = RepoCore.SEED.commits.filter((/** @type {any} */ c) => Views.project === "ALL" || c.projectId === Views.project);
    if (list.length === 0) {
      host.append(el(document, "p", { text: "No commits on record for this project." }));
      return;
    }
    const rows = list.map((/** @type {any} */ c) => [c.id, Views.untrusted(c.message), c.projectId, c.authorMemberId, Views.when(c.committedAt), `+${c.linesAdded} -${c.linesDeleted}`, c.pullRequestId || "none"]);
    host.append(el(document, "div", { class: "dm-scroll" }, [table(document, `${list.length} simulated commits. Times are UTC.`, ["Commit", "Message", "Project", "Author", "Committed", "Lines", "Pull request"], rows)]));
  }

  static renderRisk() {
    const host = Views.$("risk-body");
    clear(host);
    const prs = RepoCore.SEED.pullRequests.filter((/** @type {any} */ p) => (Views.project === "ALL" || p.projectId === Views.project) && p.status === "open");
    if (prs.length === 0) {
      host.append(el(document, "p", { text: "No open pull requests for this project, so there is nothing to rate for size or staleness." }));
      return;
    }
    const rows = prs.map((/** @type {any} */ p) => {
      const s = sizeIndicators(p);
      const r = reviewIndicators(p, RepoCore.SEED.simulatedNow);
      return [p.id, `${s.linesChanged} lines, ${s.filesChanged} files`, s.band, r.reviewState.replace("_", " "), `${r.ageDays} days open, ${r.daysSinceLastReviewActivity} days since review activity`, r.stale ? "stale" : "not stale"];
    });
    host.append(el(document, "div", { class: "dm-scroll" }, [table(document, "Open pull requests only. The simulated date is Wednesday 2026-12-09 10:00 UTC.", ["Pull request", "Size", "Band", "Review", "Age and activity", "Stale"], rows)]));
  }

  static async renderCapabilities() {
    const host = Views.$("capabilities-body");
    clear(host);
    try {
      const response = await fetch("./agent-manifest.json");
      if (!response.ok) throw new Error(`The manifest answered ${response.status}.`);
      const m = await response.json();
      const net = m.networks[0];
      host.append(el(document, "p", { text: `${m.brand}. Network ${net.name}, front agent ${net.front_man}.` }));
      host.append(el(document, "p", { text: "Published capabilities (other sites read these from the manifest):" }));
      const caps = el(document, "p");
      for (const tag of net.tags.filter((/** @type {string} */ t) => t.startsWith("capability:"))) caps.append(el(document, "span", { class: "dm-chip", text: tag.slice("capability:".length) }));
      host.append(caps);
      host.append(el(document, "p", { text: `Actions the assistant can use: ${m.actions.agentTools.join(", ")}. All of them only read.` }));
      host.append(el(document, "p", { text: "Sample questions:" }));
      const ul = el(document, "ul");
      for (const q of net.sample_queries) ul.append(el(document, "li", { text: q }));
      host.append(ul);
      host.append(el(document, "p", { class: "dm-note" }, [document.createTextNode("Public files: "), el(document, "a", { text: "agent-manifest.json", attrs: { href: "agent-manifest.json" } }), document.createTextNode(", "), el(document, "a", { text: "deliveryos_repo.network.json", attrs: { href: "deliveryos_repo.network.json" } }), document.createTextNode(".")]));
    } catch (error) {
      host.append(el(document, "p", { class: "dm-error", text: `The manifest could not be read: ${error instanceof Error ? error.message : "unknown error"}. Reload the page to retry.` }));
    }
  }

  static renderServed() {
    const host = Views.$("served-body");
    clear(host);
    host.append(el(document, "p", { text: "This page cannot show how many requests other sites made to this site." }));
    host.append(el(document, "p", { class: "dm-note", text: "When another site asks this site's assistant a question, the work runs in that site's visitor's browser, in a hidden frame on this origin. Browsers may keep that frame's storage apart from this page's, and this site has no server to count requests. So there is no honest number to show, and none is invented." }));
  }

  static start() {
    Views.renderFilter();
    Views.renderPulls();
    Views.renderCommits();
    Views.renderRisk();
    Views.renderServed();
    void Views.renderCapabilities();
  }
}

window.addEventListener("error", (e) => Views.banner(`Something on this page failed: ${e.message}. The data views may be incomplete.`));
window.addEventListener("unhandledrejection", (e) => Views.banner(`Something on this page failed: ${e.reason instanceof Error ? e.reason.message : "unknown error"}. The data views may be incomplete.`));
try {
  Views.start();
} catch (error) {
  Views.banner(`The page could not start: ${error instanceof Error ? error.message : "unknown error"}.`);
}
