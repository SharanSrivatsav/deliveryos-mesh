// @ts-check
// The Live Investigation screen: the plan, the timeline of real events, the evidence cards, the root
// cause analysis, the model's remark kept apart, and the approval controls. The Approve handler runs
// only for a trusted click (SEC-12), shows the irreversible-action dialog (A-5), and then goes through
// the single gate. Nothing here animates a call that has not happened.
import { TRANSITIONS } from "../incidents/incident-manager.js";
import { allFindings } from "../evidence/evidence-store.js";
import { table } from "../../shared/ui/dom.js";
import { h, chip, code, labelChip, when, memberName, evidenceCard, quarantineCard, confirmDialog, Notice } from "./widgets.js";

/** @param {HTMLElement} root @param {any} page @param {string | null} incidentId */
export function renderInvestigation(root, page, incidentId) {
  const s = page.getState();
  const picker = h("select", { attrs: { id: "inc-picker", "data-key": "picker" }, on: { change: (/** @type {any} */ e) => { location.hash = `#/investigation/${e.target.value}`; } } }, s.incidents.map((/** @type {any} */ i) => h("option", { text: `${i.id} ${i.title}`.slice(0, 90), attrs: { value: i.id, ...(i.id === incidentId ? { selected: "" } : {}) } })));
  root.append(h("h1", { text: "Live Investigation" }), h("div", { class: "dm-controls" }, [h("label", { text: "Incident", attrs: { for: "inc-picker" } }), picker]));
  const v = incidentId ? page.getInvestigation(incidentId) : null;
  if (!v) { root.append(h("p", { text: "Choose an incident above. Nothing has been investigated yet." })); return; }
  const msg = Notice.node();
  /** @param {any} r */
  const say = (r) => Notice.set(r.ok ? (r.label === "SIMULATED" ? `Simulated rollback done: ${r.deploymentId} to ${r.toDeploymentId}. Nothing real changed.` : "Done.") : (r.reason || "That did not work."));
  root.append(summary(v, s, page, say), msg, controls(v, page, say));
  if (v.deployment && v.deployment.rollback) root.append(rollbackBanner(v));
  root.append(planBlock(v), pendingBlock(v), timelineBlock(v), evidenceBlock(v), rcaBlock(v, page, say), remarkBlock(v));
}

/** @param {any} v @param {any} s @param {any} page @param {(r: any) => void} say */
function summary(v, s, page, say) {
  const i = v.incident;
  const next = TRANSITIONS[i.status] || [];
  const btn = (/** @type {string} */ text, /** @type {string} */ key, /** @type {() => any} */ fn) => h("button", { text, attrs: { "data-key": key }, on: { click: () => say(fn()) } });
  const buttons = [];
  if (next.includes("acknowledged")) buttons.push(btn("Acknowledge", "ack", () => page.acknowledge(i.id)));
  if (next.includes("investigating") && i.status !== "open") buttons.push(btn("Back to investigating", "inv", () => page.markInvestigating(i.id)));
  if (next.includes("escalated")) buttons.push(btn("Escalate", "esc", () => page.escalate(i.id)));
  if (next.includes("resolved")) buttons.push(btn("Resolve", "res", () => page.resolve(i.id)));
  const owner = h("select", { attrs: { "aria-label": "Assign to", "data-key": "owner" }, on: { change: (/** @type {any} */ e) => { if (e.target.value) say(page.assignOwner(i.id, e.target.value)); } } }, [h("option", { text: "Assign to…", attrs: { value: "" } }), ...s.roster.map((/** @type {any} */ m) => h("option", { text: `${m.name}, ${m.role}`, attrs: { value: m.id } }))]);
  return h("section", { class: "dm-card", attrs: { "aria-label": "Incident" } }, [
    h("h2", {}, [code(i.id), document.createTextNode(" "), chip(i.severity), document.createTextNode(" "), chip(i.status)]),
    h("p", { text: i.title }),
    h("p", { class: "dm-note", text: `${i.kind === "risk_case" ? "Risk case" : "Incident"} in ${i.projectId}, ${i.environment}. Failing stage: ${i.failingStage || "none"}. Deployment: ${i.deploymentId || "none"}. Owner: ${memberName(i.ownerMemberId, s.roster)}. Opened ${when(i.openedAt)}.` }),
    h("div", { class: "dm-controls" }, [...buttons, owner]),
    h("p", { class: "dm-note", text: "These buttons are yours. The assistant has no tool that changes an incident's status, an approval or a deployment. All data is simulated." }),
  ]);
}

/** @param {any} v @param {any} page @param {(r: any) => void} say */
function controls(v, page, say) {
  const id = v.incident.id;
  const ask = `Investigate incident ${id} and tell me the likely cause.`;
  const list = [h("button", { text: "Run local investigation (rule-based, no AI)", attrs: { "data-key": "local" }, on: { click: () => say(page.runLocalInvestigation(id)) } })];
  if (v.investigation) list.push(h("button", { text: "Conclude investigation", attrs: { "data-key": "conclude" }, on: { click: () => say(page.concludeInvestigation(id)) } }));
  else list.push(h("button", { text: "Start investigation for the assistant", attrs: { "data-key": "start" }, on: { click: () => say(page.startInvestigation(id)) } }));
  if (v.investigation && (v.investigation.communicationIds.length || v.pending.length)) list.push(h("button", { text: "Start a new investigation", attrs: { "data-key": "restart" }, on: { click: () => say(page.startInvestigation(id)) } }));
  return h("section", { class: "dm-card" }, [
    h("h3", { text: "Investigate" }),
    h("p", { text: "A local investigation uses only this site's own records and a plan written by rules. It is not AI, and it does not contact any partner site." }),
    h("p", {}, [document.createTextNode("To consult partner sites, ask the assistant below with your own AI key, for example: "), h("q", { text: ask }), document.createTextNode(". You allow or decline each partner contact on a card.")]),
    h("div", { class: "dm-controls" }, list), h("p", { class: "dm-note", text: v.investigation ? `Investigation ${v.investigation.id}, correlation ${v.investigation.correlationId}, status:` : "No investigation yet for this incident." }), v.investigation ? chip(v.status) : null,
  ]);
}

/** @param {any} v */
function rollbackBanner(v) {
  const r = v.deployment.rollback;
  return h("section", { class: "dm-card dm-banner" }, [h("h3", { text: "ROLLED BACK (SIMULATED)" }), h("p", { text: `${v.deployment.id} was rolled back to ${r.toDeploymentId} on ${when(r.at)} after approval ${r.approvalId}. This is a simulation. Nothing real changed.` })]);
}

/** @param {any} v */
function planBlock(v) {
  const plan = v.investigation ? v.investigation.plan : [];
  const rows = plan.map((/** @type {any} */ e) => [e.peerSiteId, chip(e.decision === "consult" ? "running" : "skipped", e.decision), e.capability || "none", e.reason + (e.unavailable ? " (unavailable)" : "")]);
  return h("section", {}, [h("h3", { text: "Plan" }), plan.length ? h("div", { class: "dm-scroll" }, [table(document, "Which peers to consult and why, recorded before any request", ["Peer", "Decision", "Capability", "Reason"], rows)]) : h("p", { text: "No plan recorded yet. A plan is recorded before the first partner request." })]);
}

/** @param {any} v */
function pendingBlock(v) {
  if (!v.pending.length) return h("div");
  return h("section", { class: "dm-card" }, [h("h3", { text: "Waiting for a partner" }), ...v.pending.map((/** @type {any} */ p) => h("p", { text: `${p.peerSiteId} was asked at ${when(new Date(p.startedAtMs).toISOString())}. The deadline is ${when(new Date(p.deadlineAtMs).toISOString())}. If it passes, a timeout is recorded. The runtime may still be waiting for the peer.` }))]);
}

/** @param {any} v */
function timelineBlock(v) {
  const items = v.timeline.map((/** @type {any} */ e) => h("li", {}, [h("span", { class: "dm-note", text: `${when(e.ts)} ` }), code(e.kind), h("span", { text: ` ${e.peerSiteId ? e.peerSiteId + ": " : ""}${e.detail || ""}${e.durationMs !== undefined ? ` (${e.durationMs} ms)` : ""}` })]));
  return h("section", {}, [h("h3", { text: "Timeline" }), h("p", { class: "dm-note", text: "Only events that happened, with their real times." }), h("ol", { class: "dm-timeline", attrs: { role: "status", "aria-live": "polite" } }, items.length ? items : [h("li", { text: "No events yet." })])]);
}

/** @param {any} v */
function evidenceBlock(v) {
  const kids = [h("h3", { text: "Evidence" })];
  const findings = allFindings(v.evidence);
  for (const src of v.evidence.sources) {
    kids.push(h("h4", { text: src.siteId === "deliveryos-devops" ? "DeliveryOS DevOps, own records" : `${src.siteId}, validated answer` }));
    for (const l of src.limitations) kids.push(h("p", { class: "dm-note", text: `Limitation (${l.code}): ${l.statement}` }));
    const mine = findings.filter((f) => f.siteId === src.siteId);
    if (!mine.length) kids.push(h("p", { text: "No findings from this source." }));
    for (const f of mine) kids.push(evidenceCard(f));
  }
  const rejected = v.comms.filter((/** @type {any} */ c) => c.outcome !== "accepted");
  if (rejected.length) kids.push(h("h4", { text: "Not evidence" }), ...rejected.map(quarantineCard));
  return h("section", {}, kids);
}

/** @param {any} v @param {any} page @param {(r: any) => void} say */
function rcaBlock(v, page, say) {
  const r = v.rca;
  const kids = [h("h3", { text: "Root cause analysis (rule-based, built from validated findings)" }), h("p", { text: r.summary }), h("p", {}, [document.createTextNode("Confidence: "), chip(r.confidence === "high" ? "passed" : r.confidence === "medium" ? "awaiting_decision" : "skipped", r.confidence), document.createTextNode(r.partial ? " This result is partial." : "")])];
  kids.push(h("h4", { text: "Statements" }), h("ul", { class: "dm-statements" }, r.statements.map((/** @type {any} */ st) => h("li", {}, [labelChip(st.label), document.createTextNode(` ${st.text} `), ...st.citations.map((/** @type {string} */ c) => code(c))]))));
  kids.push(h("h4", { text: "Business impact" }), h("p", {}, [labelChip(r.businessImpact.label), document.createTextNode(` ${r.businessImpact.text} Basis: ${r.businessImpact.basis}`)]));
  kids.push(h("h4", { text: "Delivery risk" }), h("p", {}, [labelChip("PREDICTION"), document.createTextNode(` ${r.deliveryRisk.level}. ${r.deliveryRisk.basis}`)]));
  if (r.missingInputs.length) kids.push(h("h4", { text: "Missing inputs" }), h("ul", {}, r.missingInputs.map((/** @type {any} */ m) => h("li", { text: `${m.siteId} (${m.state}): ${m.reason}. ${m.effect}` }))));
  if (r.skipped.length) kids.push(h("h4", { text: "Skipped on purpose" }), h("ul", {}, r.skipped.map((/** @type {any} */ m) => h("li", { text: `${m.siteId}: ${m.why}` }))));
  kids.push(h("h4", { text: "Next steps" }), ...(r.nextSteps.length ? r.nextSteps.map((/** @type {any} */ n) => nextStep(n, v, page, say)) : [h("p", { text: "No recommendation yet." })]));
  return h("section", {}, kids);
}

/** @param {any} n @param {any} v @param {any} page @param {(r: any) => void} say */
function nextStep(n, v, page, say) {
  const tag = n.consequential ? "needs Approve" : "advice only";
  const card = h("article", { class: "dm-card" }, [h("p", {}, [code(n.action), document.createTextNode(` ${n.rationale} `), h("span", { class: "dm-note", text: `${tag}. priority ${n.priority}, confidence ${n.confidence}. cites ${n.basedOn.join(", ")}` })])]);
  if (!(n.consequential && n.action === "rollback")) { if (n.consequential) card.append(h("p", { class: "dm-note", text: "Advice only. A person acts on it outside this site." })); return card; }
  const approvals = v.approvals.filter((/** @type {any} */ a) => a.recommendationId === n.key);
  const live = approvals.find((/** @type {any} */ a) => a.state === "pending" || a.state === "approved");
  if (v.deployment && v.deployment.rollback) { card.append(h("p", { class: "dm-note", text: "Already rolled back (SIMULATED)." })); return card; }
  if (!live) { card.append(h("button", { text: "Request approval", attrs: { "data-key": `req-${n.key}` }, on: { click: async () => say(await page.requestApproval(v.incident.id, n.key)) } })); }
  else card.append(approvalCard(live, v, page, say));
  for (const a of approvals.filter((/** @type {any} */ x) => x !== live)) card.append(h("p", { class: "dm-note" }, [chip(a.state), document.createTextNode(` approval ${a.id}`)]));
  return card;
}

/** @param {any} a @param {any} v @param {any} page @param {(r: any) => void} say */
function approvalCard(a, v, page, say) {
  const run = async (/** @type {Event} */ event) => {
    const trusted = event.isTrusted === true;
    if (!trusted) { say(await page.approveAndRollback(a.id, { trusted })); return; }
    const ok = await confirmDialog({
      title: "Roll back this deployment? (simulated)", sentence: "You are about to approve a rollback. It is a simulation: nothing real changes. This cannot be undone on this page.", confirm: "Roll back (simulated)", decline: "Do not roll back",
      details: { Incident: v.incident.id, Deployment: v.deployment.id, "Roll back to": v.deployment.previousDeploymentId, Evidence: `snapshot ${a.evidenceSnapshotHash.slice(0, 12)}`, Expires: when(a.expiresAt), Outcome: "SIMULATED" },
    });
    if (!ok) return;
    if (a.state === "pending") { const d = page.decideApproval(a.id, "approved", { trusted }); if (!d.ok) { say(d); return; } }
    say(await page.approveAndRollback(a.id, { trusted }));
  };
  return h("div", { class: "dm-approval" }, [
    h("p", {}, [chip(a.state), document.createTextNode(` approval ${a.id}. Bound to the evidence snapshot ${a.evidenceSnapshotHash.slice(0, 12)}. Expires ${when(a.expiresAt)}. The outcome is SIMULATED.`)]),
    h("div", { class: "dm-controls" }, [
      h("button", { text: a.state === "approved" ? "Run the simulated rollback" : "Approve (simulated rollback)", attrs: { "data-key": "approve" }, on: { click: run } }),
      a.state === "pending" ? h("button", { class: "assistant-decline", text: "Reject", attrs: { "data-key": "reject" }, on: { click: (/** @type {Event} */ e) => say(page.decideApproval(a.id, "rejected", { trusted: e.isTrusted === true })) } }) : null,
    ]),
  ]);
}

/** @param {any} v */
function remarkBlock(v) {
  if (!v.remark) return h("div");
  return h("section", { class: "dm-card dm-remark" }, [h("h3", { text: "Model-written, unverified" }), h("p", { class: "dm-note", text: `The assistant wrote this at ${when(v.remark.ts)}. It cites no evidence and is not counted as evidence.${v.remark.flagged ? " The content policy flagged it." : ""}` }), h("blockquote", { text: v.remark.text })]);
}
