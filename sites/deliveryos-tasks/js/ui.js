// @ts-check
// The page's views. Strings from the data are set with textContent only (SEC-02).
// If anything here fails, the page shows a visible banner and the rest keeps working (SEC-30).
import { App } from "./page.js";
import { TasksCore } from "./core.js";
import { Clock } from "../shared/clock.js";
import { checkContent } from "../shared/contract/content-policy.js";
import { clear, el, table } from "../shared/ui/dom.js";
import { bottlenecks, dependencyChain, findMember, milestoneStatus, workload } from "./analysis.js";

const NOW = TasksCore.SEED.simulatedNow;
/** @param {string} ymd */
const day = (ymd) => Clock.formatDate(`${ymd}T00:00:00.000Z`);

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

  /** @param {string} text @param {boolean} [warn] */
  static chip(text, warn = false) {
    return el(document, "span", { class: warn ? "dm-chip dm-flag" : "dm-chip", text });
  }

  /** Raw text from a record, plus a visible flag when the content policy would withhold it. @param {string} text */
  static untrusted(text) {
    const box = el(document, "span", { text });
    if (checkContent(text).length) box.append(document.createTextNode(" "), Views.chip("flagged: reads like an instruction to an AI, not passed to the assistant", true));
    return box;
  }

  static renderFilter() {
    const select = /** @type {HTMLSelectElement} */ (Views.$("project-filter"));
    clear(select);
    select.append(el(document, "option", { text: "All projects", attrs: { value: "ALL" } }));
    for (const p of TasksCore.SEED.projects) select.append(el(document, "option", { text: `${p.name} (${p.id})`, attrs: { value: p.id } }));
    select.addEventListener("change", () => { Views.project = select.value; Views.renderTasks(); Views.renderMilestones(); Views.renderWorkload(); });
  }

  /** @param {any} t */
  static lateText(t) {
    return t.status !== "done" && t.dueDate < NOW.slice(0, 10) ? "overdue" : "";
  }

  static renderTasks() {
    const host = Views.$("tasks-table");
    clear(host);
    const tasks = TasksCore.SEED.tasks.filter((/** @type {any} */ t) => Views.project === "ALL" || t.projectId === Views.project);
    if (tasks.length === 0) { host.append(el(document, "p", { text: "No tasks on record for this project. Pick another project or All projects." })); return; }
    const rows = tasks.map((/** @type {any} */ t) => {
      const open = el(document, "button", { text: "Open", attrs: { type: "button", "aria-label": `Open task ${t.id}` } });
      open.addEventListener("click", () => Views.openTask(t.id));
      const m = findMember(TasksCore.SEED, t.assigneeMemberId);
      return [t.id, Views.untrusted(t.title), t.status.replace("_", " "), t.priority, m ? `${m.id}, ${m.role}` : "unassigned", day(t.dueDate), Views.lateText(t), `${t.remainingHours} of ${t.estimateHours} h`, open];
    });
    host.append(el(document, "div", { class: "dm-scroll" }, [table(document, `${tasks.length} simulated tasks. Dates carry their weekday. The simulated date is Wednesday 2026-12-09.`, ["Task", "Title", "Status", "Priority", "Assignee", "Due", "Late", "Remaining", ""], rows)]));
  }

  /** @param {string} id */
  static openTask(id) {
    const sel = App.page.selectTask(id);
    const host = Views.$("task-detail");
    clear(host);
    if (!sel.ok) { host.append(el(document, "p", { class: "dm-error", text: `${sel.reason} Pick a task from the table.` })); return; }
    const t = /** @type {any} */ (TasksCore.SEED.tasks.find((/** @type {any} */ x) => x.id === id));
    host.append(el(document, "h3", { text: `Task ${id}`, attrs: { tabindex: "-1" } }));
    host.append(el(document, "p", {}, [document.createTextNode("Description (plain text from the tracker): "), Views.untrusted(t.description)]));
    host.append(el(document, "p", { class: "dm-note", text: `Sprint ${t.sprint}. Due ${day(t.dueDate)}. Linked pull requests: ${t.linkedPullRequestIds.join(", ") || "none"}. Simulated data.` }));
    const chain = dependencyChain(id, TasksCore.SEED);
    const rows = chain.links.map((/** @type {any} */ l) => [l.from, l.taskId, l.status || (l.cycle ? "cycle" : "missing"), l.assigneeMemberId || "", l.dueDate ? day(l.dueDate) : ""]);
    host.append(rows.length ? table(document, "Dependency chain, followed once and stopped at a cycle.", ["From", "Depends on", "Status", "Assignee", "Due"], rows) : el(document, "p", { text: "This task depends on no other task." }));
    host.querySelector("h3")?.focus();
  }

  static renderMilestones() {
    const host = Views.$("milestones-body");
    clear(host);
    const list = TasksCore.SEED.milestones.filter((/** @type {any} */ m) => Views.project === "ALL" || m.projectId === Views.project);
    if (!list.length) { host.append(el(document, "p", { text: "No milestones for this project." })); return; }
    const rows = list.map((/** @type {any} */ m) => {
      const s = /** @type {any} */ (milestoneStatus(m.id, TasksCore.SEED, NOW));
      const bn = bottlenecks(m.id, TasksCore.SEED, NOW).map((b) => `${b.memberId} (ratio ${Math.round(b.loadRatio * 100) / 100}; holds ${b.overdueBlockingTaskIds.join(", ")})`).join("; ");
      const blockedList = TasksCore.SEED.tasks.filter((/** @type {any} */ t) => m.taskIds.includes(t.id) && t.status === "blocked").map((/** @type {any} */ t) => `${t.id} by ${t.dependsOn.join(", ")}`).join("; ");
      return [m.id, m.name, day(m.dueDate), `${s.daysToDue} days`, `${s.openCount} of ${s.taskCount}`, s.blockedCount, s.overdueCount, blockedList || "none", bn || "none"];
    });
    host.append(el(document, "div", { class: "dm-scroll" }, [table(document, "Milestones with counts computed from the task records.", ["Milestone", "Name", "Due", "To go", "Open", "Blocked", "Overdue", "Blocked by", "Bottleneck rule"], rows)]));
  }

  static renderWorkload() {
    const host = Views.$("workload-body");
    clear(host);
    const projectTasks = (/** @type {string} */ id) => TasksCore.SEED.tasks.some((/** @type {any} */ t) => t.assigneeMemberId === id && t.status !== "done" && (Views.project === "ALL" || t.projectId === Views.project));
    const members = TasksCore.SEED.members.filter((/** @type {any} */ m) => Views.project === "ALL" || projectTasks(m.id));
    if (!members.length) { host.append(el(document, "p", { text: "No member has open tasks in this project." })); return; }
    const rows = members.map((/** @type {any} */ m) => {
      const w = /** @type {any} */ (workload(m.id, TasksCore.SEED, NOW));
      const away = w.unavailableWorkdays.length ? ` minus ${w.unavailableWorkdays.length} unavailable day(s) x 8 h` : "";
      return [`${m.id} ${m.displayName}`, m.role, w.loadRatioRounded, w.band, `${Math.round(w.remainingHoursInWindow * 10) / 10} h / ${w.availableHours} h (capacity ${m.capacityHoursPerWeek} x 2${away})`, w.inputs.map((/** @type {any} */ i) => `${i.taskId} ${i.remainingHours} h${i.overdue ? " (overdue)" : ""}`).join(", ") || "none"];
    });
    host.append(el(document, "div", { class: "dm-scroll" }, [table(document, `Window: 14 days from ${day(NOW.slice(0, 10))}. Counted by code. Thresholds: above 1.10 overallocated, below 0.50 underused (a judgment). Planned work only, not performance.`, ["Member", "Role", "Load ratio", "Band", "Calculation", "Tasks counted"], rows)]));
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
      host.append(el(document, "p", { class: "dm-note" }, [document.createTextNode("Public files: "), el(document, "a", { text: "agent-manifest.json", attrs: { href: "agent-manifest.json" } }), document.createTextNode(", "), el(document, "a", { text: "deliveryos_tasks.network.json", attrs: { href: "deliveryos_tasks.network.json" } }), document.createTextNode(".")]));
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
    Views.renderTasks();
    Views.renderMilestones();
    Views.renderWorkload();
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
