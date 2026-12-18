// @ts-check
// Small DOM helpers and the shared components of the DevOps screens: status chips with an icon and a
// text label (never colour alone), evidence label chips whose SHAPE differs, the evidence card, the
// quarantined card, and the confirmation dialog. Every untrusted string goes in with textContent
// (SEC-02); nothing here builds markup from text.
import { Clock } from "../../shared/clock.js";

const SVG_NS = "http://www.w3.org/2000/svg";

/**
 * Create an element. props: class, text, attrs, on (event handlers).
 * @param {string} tag
 * @param {{class?: string, text?: string, attrs?: Record<string, string | number | boolean>, on?: Record<string, (e: any) => void>}} [props]
 * @param {(Node | string | null | undefined | false)[]} [children]
 * @returns {HTMLElement}
 */
export function h(tag, props = {}, children = []) {
  const node = document.createElement(tag);
  if (props.class) node.className = props.class;
  if (props.text !== undefined) node.textContent = props.text;
  for (const [k, v] of Object.entries(props.attrs || {})) node.setAttribute(k, String(v));
  for (const [k, fn] of Object.entries(props.on || {})) node.addEventListener(k, fn);
  for (const c of children) if (c) node.append(c);
  return node;
}

/** @param {string} tag @param {Record<string, string | number>} attrs @param {Node[]} [children] */
export function svg(tag, attrs, children = []) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  for (const c of children) node.append(c);
  return node;
}

/** @param {HTMLElement | SVGElement} node */
export function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); }

const ICONS = {
  check: "M4 12.5l5 5L20 6.5", cross: "M6 6l12 12M18 6L6 18", dot: "M12 9a3 3 0 1 0 0.01 0", clock: "M12 6v6l4 2", dash: "M6 12h12",
  diamond: "M12 4l7 8-7 8-7-8z", question: "M9 9a3 3 0 1 1 4 2.8c-1 .6-1 1.2-1 2.2M12 17.5v.5", arrow: "M5 15l5-6 4 4 5-7", warn: "M12 5l8 14H4zM12 10v4M12 17v.5", lock: "M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z",
};

/** @param {keyof typeof ICONS} name */
function icon(name) {
  const s = svg("svg", { viewBox: "0 0 24 24", width: 14, height: 14, "aria-hidden": "true", focusable: "false" });
  s.append(svg("path", { d: ICONS[name], fill: "none", stroke: "currentColor", "stroke-width": 2.4, "stroke-linecap": "round", "stroke-linejoin": "round" }));
  return s;
}

/** @type {Record<string, [string, keyof typeof ICONS]>} */
const STATUS_STYLE = {
  passed: ["ok", "check"], failed: ["danger", "cross"], running: ["info", "clock"], queued: ["info", "clock"], skipped: ["muted", "dash"], cancelled: ["muted", "dash"],
  open: ["warn", "dot"], acknowledged: ["info", "dot"], investigating: ["info", "clock"], awaiting_decision: ["warn", "question"], escalated: ["danger", "warn"], resolved: ["ok", "check"],
  planned: ["muted", "dot"], partial: ["warn", "warn"], complete: ["ok", "check"], none: ["muted", "dash"],
  reachable: ["ok", "check"], slow: ["warn", "clock"], unreachable: ["danger", "cross"], not_checked: ["muted", "dash"], quarantined: ["danger", "warn"], not_consulted: ["muted", "dash"], consent_declined: ["warn", "dash"], denied: ["danger", "cross"],
  accepted: ["ok", "check"], synthesized: ["warn", "warn"], late: ["warn", "clock"], timeout: ["warn", "clock"], success: ["ok", "check"],
  pending: ["warn", "clock"], approved: ["ok", "check"], rejected: ["danger", "cross"], expired: ["muted", "clock"], used: ["info", "lock"],
  sev1: ["danger", "warn"], sev2: ["danger", "warn"], sev3: ["warn", "warn"], sev4: ["info", "dot"],
};

/** A status as an icon plus its words. @param {string} status @param {string} [label] */
export function chip(status, label) {
  const [kind, ic] = STATUS_STYLE[status] || ["muted", "dot"];
  return h("span", { class: `dm-status dm-status-${kind}` }, [icon(ic), document.createTextNode(label || status.replace(/_/g, " "))]);
}

/** Evidence labels differ in shape as well as colour (ui-design-standards section 3). @param {string} label */
export function labelChip(label) {
  /** @type {Record<string, [string, keyof typeof ICONS, string]>} */
  const map = { VERIFIED_FACT: ["dm-label dm-label-fact", "check", "verified fact"], AGENT_FINDING: ["dm-label dm-label-finding", "diamond", "agent finding"], ASSUMPTION: ["dm-label dm-label-assumption", "question", "assumption"], PREDICTION: ["dm-label dm-label-prediction", "arrow", "prediction, estimate"] };
  const [cls, ic, text] = map[label] || ["dm-label", "dot", String(label).slice(0, 30)];
  return h("span", { class: cls }, [icon(ic), document.createTextNode(text)]);
}

/**
 * One status message that survives a re-render. The page redraws after every state change, so a message
 * written to an old element would be lost. The text is kept here and written to whichever #dm-notice is live.
 */
export const Notice = {
  text: "",
  /** @param {string} t */
  set(t) { Notice.text = t; const el = document.getElementById("dm-notice"); if (el) el.textContent = t; },
  node() { return h("p", { class: "dm-note dm-notice", text: Notice.text, attrs: { id: "dm-notice", role: "status", "aria-live": "polite" } }); },
};

/** @param {string} text */ export const code = (text) => h("span", { class: "dm-chip", text });
/** @param {string} iso */ export const when = (iso) => Clock.formatDateTime(iso);
/** @param {string | null} id @param {{id: string, name: string}[]} roster */
export const memberName = (id, roster) => (id ? (roster.find((m) => m.id === id)?.name || id) : "unassigned");

/**
 * The shared evidence card: label, confidence and source, the statement, references, and the footer.
 * @param {any} f a finding with siteId and key
 */
export function evidenceCard(f) {
  const header = h("div", { class: "dm-card-head" }, [labelChip(f.label), h("span", { class: "dm-note", text: `confidence ${f.confidence}` }), code(String(f.siteId).replace("deliveryos-", ""))]);
  const refs = h("p", { class: "dm-refs" }, (f.evidenceRefs || []).map((/** @type {any} */ r) => code(`${r.entityType} ${r.entityId}`)));
  const foot = [];
  if (f.causalClaim && f.causalClaim !== "none") foot.push(`causal claim: ${f.causalClaim}`);
  if (f.basis) foot.push(`basis: ${f.basis}`);
  if (f.requestId) foot.push(`request ${f.requestId}`);
  return h("article", { class: "dm-card dm-evidence" }, [header, h("h4", { class: "dm-statement", text: f.statement }), f.evidenceRefs && f.evidenceRefs.length ? refs : null, foot.length ? h("p", { class: "dm-note", text: foot.join(" | ") }) : null, h("p", { class: "dm-note", text: `finding ${f.key}` })]);
}

/**
 * A response that is not evidence: quarantined, synthesized or late. The raw text, if any, is clipped
 * by the recorder, escaped by textContent and collapsed by default.
 * @param {any} comm
 */
export function quarantineCard(comm) {
  const why = comm.response && comm.response.errors && comm.response.errors[0] ? comm.response.errors[0].message : comm.outcome === "late" ? "The answer arrived after its deadline and was not used." : "No valid answer.";
  const kids = [
    h("div", { class: "dm-card-head" }, [chip(comm.outcome === "quarantined" ? "quarantined" : comm.outcome), code(String(comm.peerSiteId).replace("deliveryos-", "")), comm.errorCode ? code(comm.errorCode) : null, comm.testControl ? h("span", { class: "dm-note", text: "simulated hostile response (test control)" }) : null]),
    h("p", { text: why }),
    h("p", { class: "dm-note", text: `Excluded from the evidence set. request ${comm.requestId}, ${comm.durationMs ?? 0} ms.` }),
  ];
  if (comm.rawTextClipped) kids.push(h("details", {}, [h("summary", { text: `Raw text, escaped and clipped${comm.clipped ? " (clipped to 2000 characters)" : ""}` }), h("pre", { text: comm.rawTextClipped })]));
  return h("article", { class: "dm-card dm-quarantine" }, kids);
}

/**
 * Ask the person to confirm an irreversible action. Native <dialog>, focus starts on the heading so a
 * stray Enter confirms nothing, Escape declines.
 * @param {{title: string, sentence: string, confirm: string, decline: string, details?: Record<string, string>}} c
 * @returns {Promise<boolean>}
 */
export function confirmDialog(c) {
  return new Promise((resolve) => {
    const dialog = /** @type {HTMLDialogElement} */ (h("dialog", { class: "assistant-review", attrs: { "aria-labelledby": "dm-confirm-title" } }));
    const heading = h("h2", { text: c.title, attrs: { id: "dm-confirm-title", tabindex: -1, autofocus: "" } });
    dialog.append(heading, h("p", { text: c.sentence }));
    const entries = Object.entries(c.details || {});
    if (entries.length) dialog.append(h("dl", {}, entries.flatMap(([k, v]) => [h("dt", { text: k }), h("dd", { text: v })])));
    dialog.append(
      h("button", { text: c.confirm, on: { click: () => dialog.close("confirm") } }),
      h("button", { class: "assistant-decline", text: c.decline, on: { click: () => dialog.close("decline") } }),
    );
    dialog.addEventListener("close", () => { dialog.remove(); resolve(dialog.returnValue === "confirm"); });
    document.body.append(dialog);
    dialog.showModal();
  });
}
