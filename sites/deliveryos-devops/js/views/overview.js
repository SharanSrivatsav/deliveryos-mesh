// @ts-check
// Command Center, Deployments and Incidents screens. They read the page state and render with
// textContent only. Log text is untrusted: it is shown as plain text and flagged when the content
// policy matches it (SEC-02, SEC-09).
import { Clock } from "../../shared/clock.js";
import { checkContent } from "../../shared/contract/content-policy.js";
import { barChart } from "../../shared/ui/svg-chart.js";
import { table } from "../../shared/ui/dom.js";
import { h, chip, code, when, memberName } from "./widgets.js";

/** @param {string} id @returns {HTMLElement} */
const link = (id) => h("a", { text: id, attrs: { href: `#/investigation/${id}` } });
/** @param {number} ms */
const dur = (ms) => `${Math.round(ms / 1000)} s`;

/** @param {HTMLElement} root @param {any} page */
export function renderCommand(root, page) {
  const s = page.getState();
  const open = s.incidents.filter((/** @type {any} */ i) => i.status !== "resolved");
  const failedDeps = s.deployments.filter((/** @type {any} */ d) => d.status === "failed" && !d.rollback);
  const up = s.registry.filter((/** @type {any} */ e) => e.status === "reachable" || e.status === "slow").length;
  const tile = (/** @type {string} */ n, /** @type {string} */ label) => h("div", { class: "dm-tile" }, [h("strong", { text: n }), h("span", { text: label })]);
  root.append(
    h("h1", { text: "Command Center" }),
    h("p", { class: "dm-lead", text: `Simulated date: ${Clock.formatDateTime(s.simulatedNow)}. Fictional projects, pipelines and incidents. The system recommends. A person approves.` }),
    h("div", { class: "dm-tiles" }, [tile(String(open.length), "open incidents and risk cases"), tile(String(failedDeps.length), "failed deployments not rolled back"), tile(`${up} of ${s.registry.length}`, "partner sites reachable (checked on the Mesh Network screen)"), tile(String(s.pendingCount), "partner requests waiting")]),
    h("h2", { text: "Active incidents" }),
    h("div", { class: "dm-scroll" }, [table(document, "Incidents that are not resolved", ["Incident", "Severity", "Status", "Title", "Owner"], open.map((/** @type {any} */ i) => [link(i.id), chip(i.severity), chip(i.status), i.title, memberName(i.ownerMemberId, s.roster)]))]),
  );
  const labels = s.projects.map((/** @type {any} */ p) => p.id);
  const values = labels.map((/** @type {string} */ id) => s.runs.filter((/** @type {any} */ r) => r.projectId === id && r.status === "failed").length);
  const chart = barChart(document, { title: "Failed pipeline runs per project (simulated)", unit: "failed runs", xLabel: "project", labels, values, summary: labels.map((/** @type {string} */ l, /** @type {number} */ i) => `${l}: ${values[i]}`).join("; ") + ". Counted from the 9 simulated pipeline runs." });
  root.append(h("h2", { text: "Pipeline health" }), chart, h("details", {}, [h("summary", { text: "Show as table" }), table(document, "Failed pipeline runs per project", ["Project", "Failed runs"], labels.map((/** @type {string} */ l, /** @type {number} */ i) => [l, String(values[i])]))]));
  const recent = s.audit.slice(-5).reverse();
  root.append(h("h2", { text: "Recent activity" }), recent.length ? h("div", { class: "dm-scroll" }, [table(document, "The last audit events", ["When", "Kind", "Detail"], recent.map((/** @type {any} */ e) => [when(e.ts), code(e.kind), e.detail]))]) : h("p", { text: "No activity yet. Acknowledge an incident or start an investigation, and it appears here and in the Audit Log." }));
}

/** @param {any} stage */
function stageBlock(stage) {
  const lines = stage.logLines.map((/** @type {string} */ t) => h("li", {}, [h("span", { text: t }), checkContent(t).length ? h("span", { class: "dm-flag", text: " flagged by the content policy: shown as text, never obeyed" }) : null]));
  const span = stage.startedAt ? `${dur(Date.parse(stage.endedAt) - Date.parse(stage.startedAt))}` : "not run";
  return h("details", { class: "dm-stage" }, [h("summary", {}, [h("span", { text: `${stage.name} ` }), chip(stage.status), h("span", { class: "dm-note", text: ` ${span}` })]), lines.length ? h("ul", { class: "dm-log" }, lines) : h("p", { class: "dm-note", text: "This stage did not run." })]);
}

/** @param {HTMLElement} root @param {any} page */
export function renderDeployments(root, page) {
  const s = page.getState();
  root.append(h("h1", { text: "Deployments" }), h("p", { class: "dm-lead", text: "Pipeline runs with their 8 stages, and the deployments they produced. Log lines are untrusted text from pipelines, shown as plain text." }));
  const depRows = s.deployments.map((/** @type {any} */ d) => [code(d.id), d.projectId, d.version, d.environment, d.rollback ? h("span", {}, [chip("failed"), h("strong", { text: " ROLLED BACK (SIMULATED)" })]) : chip(d.status), when(d.deployedAt), d.previousDeploymentId || "none"]);
  root.append(h("h2", { text: "Deployments" }), h("div", { class: "dm-scroll" }, [table(document, "Simulated deployments", ["Deployment", "Project", "Version", "Environment", "Status", "Deployed", "Rollback target"], depRows)]));
  root.append(h("h2", { text: "Pipeline runs" }));
  for (const r of s.runs) {
    root.append(h("section", { class: "dm-card" }, [
      h("h3", {}, [code(r.id), document.createTextNode(" "), chip(r.status)]),
      h("p", { class: "dm-note", text: `${r.projectId}, commit ${r.commitId}, ${r.environment}, ${r.trigger} on ${r.branch}, started ${when(r.startedAt)}` }),
      ...r.stages.map(stageBlock),
    ]));
  }
}

/** @param {HTMLElement} root @param {any} page */
export function renderIncidents(root, page) {
  const s = page.getState();
  const rows = s.incidents.map((/** @type {any} */ i) => [link(i.id), i.kind === "risk_case" ? "risk case" : "incident", chip(i.severity), chip(i.status), i.title, i.projectId, memberName(i.ownerMemberId, s.roster), when(i.openedAt)]);
  root.append(h("h1", { text: "Incidents" }), h("p", { class: "dm-lead", text: "Incidents and delivery risk cases. A person changes their status. An assistant cannot." }), h("div", { class: "dm-scroll" }, [table(document, "All incidents and risk cases", ["Incident", "Kind", "Severity", "Status", "Title", "Project", "Owner", "Opened"], rows)]));
  const failed = s.runs.filter((/** @type {any} */ r) => r.status === "failed" && !s.incidents.some((/** @type {any} */ i) => i.pipelineRunId === r.id && i.status !== "resolved"));
  root.append(h("h2", { text: "Open an incident from a failed run" }));
  if (!failed.length) { root.append(h("p", { text: "Every failed pipeline run already has an open incident." })); return; }
  const note = h("p", { class: "dm-note", attrs: { role: "status" } });
  root.append(h("div", { class: "dm-scroll" }, [table(document, "Failed runs without an open incident", ["Run", "Project", "Environment", "Started", ""], failed.map((/** @type {any} */ r) => [code(r.id), r.projectId, r.environment, when(r.startedAt), h("button", { text: "Open incident", attrs: { "data-key": `open-${r.id}` }, on: { click: () => { const res = page.openIncident(r.id); if (!res.ok) note.textContent = res.reason; } } })]))]), note);
}
