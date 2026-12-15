// @ts-check
// The page's views. Strings from the data are set with textContent only (SEC-02).
// If anything here fails, the page shows a visible banner and the rest keeps working (SEC-30).
import { App } from "./page.js";
import { TestingCore } from "./core.js";
import { Clock } from "../shared/clock.js";
import { clear, el, statusChip, table } from "../shared/ui/dom.js";
import { barChart } from "../shared/ui/svg-chart.js";
import { recurrence, flakiness, runsOfProject } from "./analysis.js";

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

  static renderFilter() {
    const select = /** @type {HTMLSelectElement} */ (Views.$("project-filter"));
    clear(select);
    select.append(el(document, "option", { text: "All projects", attrs: { value: "ALL" } }));
    for (const p of TestingCore.SEED.projects) select.append(el(document, "option", { text: `${p.name} (${p.id})`, attrs: { value: p.id } }));
    select.addEventListener("change", () => {
      Views.project = select.value;
      Views.renderRuns();
      Views.renderAnalysis();
    });
  }

  static renderRuns() {
    const host = Views.$("runs-table");
    clear(host);
    const runs = TestingCore.listTestRuns(Views.project === "ALL" ? {} : { projectId: Views.project }).runs;
    if (runs.length === 0) {
      host.append(el(document, "p", { text: "No test runs on record for this project. Pick another project or All projects." }));
      return;
    }
    const rows = runs.map((r) => {
      const open = el(document, "button", { text: "Open", attrs: { type: "button", "aria-label": `Open test run ${r.id}` } });
      open.addEventListener("click", () => Views.openRun(r.id));
      return [r.id, r.projectId, r.suite === "ci" ? "CI" : "Post-deploy", r.commitId, Views.when(r.startedAt), `${r.failed} of ${r.total}`, statusChip(document, /** @type {"passed" | "failed"} */ (r.status)), open];
    });
    const wrap = el(document, "div", { class: "dm-scroll" }, [table(document, `${runs.length} simulated test runs. Times are UTC.`, ["Run", "Project", "Suite", "Commit", "Started", "Failed", "Status", ""], rows)]);
    host.append(wrap);
  }

  /** @param {string} runId */
  static openRun(runId) {
    const sel = App.page.selectRun(runId);
    const host = Views.$("run-detail");
    clear(host);
    if (!sel.ok) {
      host.append(el(document, "p", { class: "dm-error", text: `${sel.reason} Pick a run from the table.` }));
      return;
    }
    const run = TestingCore.getTestRun({ runId });
    const analysis = TestingCore.analyzeFailures({ runId });
    if (!run.ok || !analysis.ok) {
      Views.banner("The run could not be read.");
      return;
    }
    host.append(el(document, "h3", { text: `Run ${runId}`, attrs: { tabindex: "-1" } }));
    host.append(el(document, "p", { class: "dm-note", text: `${run.summary.failed} of ${run.summary.total} cases failed. Commit ${run.summary.commitId}. Started ${Views.when(run.summary.startedAt)}. Simulated data.` }));
    const rows = run.cases.map((c) => [c.id, c.testName, c.category.replace("_", " "), statusChip(document, /** @type {"passed" | "failed"} */ (c.status)), `${c.durationMs} ms`, c.filePath || "", c.failureMessage || ""]);
    host.append(el(document, "div", { class: "dm-scroll" }, [table(document, "Test cases. Names and messages are data from test results and are shown as plain text.", ["Case", "Test", "Category", "Status", "Duration", "File", "Failure message"], rows)]));
    if (analysis.byCategory.length) {
      host.append(el(document, "h3", { text: "Failures by category" }));
      host.append(table(document, "Counted by code from the case records.", ["Category", "Failed cases", "Case ids"], analysis.byCategory.map((g) => [g.category.replace("_", " "), g.count, g.caseIds.join(", ")])));
    }
    host.querySelector("h3")?.focus();
  }

  static renderAnalysis() {
    const host = Views.$("analysis-body");
    clear(host);
    const ids = Views.project === "ALL" ? TestingCore.projectIds() : [Views.project];
    for (const id of ids) {
      const trend = TestingCore.trend(id);
      const project = TestingCore.SEED.projects.find((p) => p.id === id);
      const total = trend.reduce((s, t) => s + t.failed, 0);
      const worst = trend.reduce((a, b) => (b.failed > a.failed ? b : a), trend[0]);
      const summary = `${project?.name}: ${total} failed cases across ${trend.length} runs. The most failures in one run: ${worst.failed} in ${worst.runId}.`;
      host.append(el(document, "h3", { text: project ? project.name : id }));
      host.append(barChart(document, { title: `Failed cases per run, ${project?.name}`, unit: "failed cases", xLabel: "test run", labels: trend.map((t) => t.runId), values: trend.map((t) => t.failed), summary }));
      const det = el(document, "details");
      det.append(el(document, "summary", { text: "Show as table" }));
      det.append(table(document, "The same numbers as the chart.", ["Run", "Started", "Failed", "Total"], trend.map((t) => [t.runId, Views.when(t.startedAt), t.failed, t.total])));
      host.append(det);
    }
  }

  static renderPatterns() {
    const host = Views.$("patterns-body");
    clear(host);
    const rows = [];
    for (const p of TestingCore.SEED.projects) {
      const names = new Set(runsOfProject(TestingCore.SEED, p.id).flatMap((r) => r.results.filter((c) => c.status === "failed").map((c) => c.testName)));
      for (const name of names) {
        const rec = recurrence(TestingCore.SEED, name, p.id);
        const fl = flakiness(TestingCore.SEED, name, p.id);
        if (!rec.recurring && !fl.flaky) continue;
        const used = [...new Set([...rec.window.map((w) => w.runId), ...fl.commits.flatMap((c) => c.runs.map((r) => r.runId))])];
        rows.push([name, p.id, rec.recurring ? `recurs: failed ${rec.failedCount} of last ${rec.window.length}` : "", fl.flaky ? "flaky: passed and failed on one commit" : "", used.join(", ")]);
      }
    }
    if (rows.length === 0) {
      host.append(el(document, "p", { text: "No recurring or flaky tests found in the simulated records." }));
      return;
    }
    host.append(el(document, "div", { class: "dm-scroll" }, [table(document, "Patterns computed by code from several runs.", ["Test", "Project", "Recurrence", "Flakiness", "Runs used"], rows)]));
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
      host.append(el(document, "p", { class: "dm-note" }, [document.createTextNode("Public files: "), el(document, "a", { text: "agent-manifest.json", attrs: { href: "agent-manifest.json" } }), document.createTextNode(", "), el(document, "a", { text: "deliveryos_testing.network.json", attrs: { href: "deliveryos_testing.network.json" } }), document.createTextNode(".")]));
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
    Views.renderRuns();
    Views.renderAnalysis();
    Views.renderPatterns();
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
