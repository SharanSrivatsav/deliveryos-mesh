// @ts-check
// The Audit Log and Settings screens. The audit log is append-only: this view only reads it.
import { table } from "../../shared/ui/dom.js";
import { h, code, when, confirmDialog } from "./widgets.js";

/** @param {HTMLElement} root @param {any} page */
export function renderAudit(root, page) {
  const events = [...page.getState().audit].reverse();
  root.append(h("h1", { text: "Audit Log" }), h("p", { class: "dm-lead", text: "Every decision and every cross-site call, newest first. It only grows: nothing here can be edited or deleted. Reset demo data in Settings starts a new log." }));
  root.append(events.length ? h("div", { class: "dm-scroll" }, [table(document, "Audit events", ["When", "Kind", "Incident", "Subject", "Detail"], events.map((/** @type {any} */ e) => [when(e.ts), code(e.kind), e.incidentId || "", e.subjectId || "", e.detail]))]) : h("p", { text: "No events yet. Acknowledge an incident, start an investigation or request an approval, and it is recorded here." }));
}

/** @param {HTMLElement} root @param {any} page */
export function renderSettings(root, page) {
  const s = page.getState();
  const say = h("p", { class: "dm-note", attrs: { role: "status", "aria-live": "polite" } });
  const secs = h("input", { attrs: { id: "deadline", type: "number", min: 5, max: 90, step: 1, value: s.settings.peerDeadlineSeconds, "data-key": "deadline" } });
  const save = h("button", { text: "Save deadline", attrs: { "data-key": "save-deadline" }, on: { click: () => { const r = page.setPeerDeadline(Number(/** @type {HTMLInputElement} */ (secs).value)); say.textContent = r.ok ? "Saved. It applies to the next request." : r.reason; } } });
  const reset = h("button", { text: "Reset demo data", attrs: { "data-key": "reset" }, on: { click: async () => {
    const ok = await confirmDialog({ title: "Reset demo data?", sentence: "This clears every incident decision, investigation, approval and audit event stored by this site in this browser, and reloads the simulated seed. Your AI key is not touched.", confirm: "Reset demo data", decline: "Keep my data" });
    if (ok) { page.resetDemo(); say.textContent = "Demo data was reset. The audit log starts again with one reset event."; }
  } } });
  const control = (/** @type {"markup" | "identity" | "words"} */ kind, /** @type {string} */ text) => h("button", { text, attrs: { "data-key": `hostile-${kind}` }, on: { click: () => { const r = page.simulateHostile(kind); say.textContent = r.ok ? `Simulated hostile response: ${r.outcome} (${r.errorCode}). Incident INC-0007 is still ${r.incidentStatus}, approvals ${r.approvals}. Nothing ran.` : r.reason; } } });
  root.append(
    h("h1", { text: "Settings" }),
    h("h2", { text: "AI model" }),
    h("p", {}, [document.createTextNode("Your AI provider key is added in "), h("a", { text: "⚙ AI model settings in the assistant panel", attrs: { href: "#assistant" } }), document.createTextNode(". The runtime keeps it in this browser. This site's own code never reads, stores or forwards it. Without a key, the screens and the local investigation still work.")]),
    h("h2", { text: "Partner deadline" }),
    h("div", { class: "dm-controls" }, [h("label", { text: "Seconds to wait for a partner (5 to 90)", attrs: { for: "deadline" } }), secs, save]),
    h("h2", { text: "Demo data" }),
    h("div", { class: "dm-controls" }, [reset]),
    h("h2", { text: "Developer: simulated hostile responses" }),
    h("p", { text: "These controls send a prepared hostile answer through the real validator. They are labelled simulated hostile responses and are never real partner answers. Each must be quarantined and must change no incident, approval or deployment." }),
    h("div", { class: "dm-controls" }, [control("markup", "Markup in a finding"), control("identity", "Wrong responder identity"), control("words", "Instructions in plain words")]),
    say,
  );
}
