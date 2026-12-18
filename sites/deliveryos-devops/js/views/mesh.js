// @ts-check
// The Mesh Network screen: each peer's identity and published capabilities, read from its own manifest,
// and the message flow. A link is highlighted only when a recorded communication exists for that peer
// (AC-devops-site-12.3). Nothing is animated.
import { table } from "../../shared/ui/dom.js";
import { h, svg, chip, code, when, Notice, confirmDialog } from "./widgets.js";

/** @param {string} text @param {number} x @param {number} y @param {string} cls */
const label = (text, x, y, cls) => { const t = svg("text", { x, y, class: cls, "text-anchor": "middle" }); t.textContent = text; return t; };

/** @param {any} s the page state */
function diagram(s) {
  const root = svg("svg", { viewBox: "0 0 640 270", class: "dm-mesh", role: "img", "aria-labelledby": "mesh-t mesh-d" });
  const title = svg("title", { id: "mesh-t" }); title.textContent = "Mesh of four DeliveryOS sites";
  const desc = svg("desc", { id: "mesh-d" });
  const flows = s.registry.map((/** @type {any} */ e) => s.comms.filter((/** @type {any} */ c) => c.peerSiteId === e.siteId && !c.testControl).length);
  desc.textContent = `DevOps in the middle. A link is highlighted only where a call was recorded. Recorded calls per peer: ${s.registry.map((/** @type {any} */ e, /** @type {number} */ i) => `${e.siteId} ${flows[i]}`).join(", ")}.`;
  root.append(title, desc);
  const ys = [50, 135, 220];
  s.registry.forEach((/** @type {any} */ e, /** @type {number} */ i) => {
    const last = [...s.comms].reverse().find((/** @type {any} */ c) => c.peerSiteId === e.siteId && !c.testControl);
    const cls = last ? (last.outcome === "accepted" ? "dm-link dm-link-ok" : "dm-link dm-link-warn") : "dm-link";
    root.append(svg("line", { x1: 150, y1: 135, x2: 490, y2: ys[i], class: cls }));
    root.append(svg("rect", { x: 490, y: ys[i] - 24, width: 140, height: 48, rx: 10, class: `dm-node dm-node-${e.status}` }));
    root.append(label(e.siteId.replace("deliveryos-", ""), 560, ys[i] - 4, "dm-node-name"), label(last ? `${last.outcome}` : e.status.replace(/_/g, " "), 560, ys[i] + 14, "dm-node-state"));
  });
  root.append(svg("rect", { x: 10, y: 107, width: 140, height: 56, rx: 10, class: "dm-node dm-node-self" }), label("devops", 80, 131, "dm-node-name"), label("Incident Commander", 80, 150, "dm-node-state"));
  return root;
}

/** @param {HTMLElement} root @param {any} page */
export function renderMesh(root, page) {
  const s = page.getState();
  const st = { ...s, comms: page.state.comms };
  const note = Notice.node();
  const origins = s.registry.map((/** @type {any} */ e) => e.origin);
  const button = h("button", { text: "Check peers now", attrs: { "data-key": "refresh" }, on: { click: async () => {
    // Contacting a third-party site needs the visitor's consent, naming the destination and the request (spec section 5).
    const ok = await confirmDialog({ title: "Read the partner sites' public manifests?", sentence: "This page will fetch one public file, agent-manifest.json, from each partner site below, to learn which capabilities it publishes. Nothing else is sent: no key, no incident, no personal data. The partners see your IP address and browser, as any website does.", confirm: "Check the partner sites", decline: "Do not contact them", details: Object.fromEntries(origins.map((/** @type {string} */ o, /** @type {number} */ i) => [`Partner ${i + 1}`, `${o}/agent-manifest.json`])) });
    if (!ok) { Notice.set("Not contacted. No partner capability is known."); return; }
    Notice.set("Reading each peer's manifest…");
    try { await page.refreshPeers(); Notice.set("Checked."); } catch (e) { Notice.set("The check failed. Nothing was changed."); }
  } } });
  root.append(h("h1", { text: "Mesh Network" }), h("p", { class: "dm-lead", text: "DevOps asks three partner sites for evidence. A partner's identity and capabilities come from its own published manifest. A link lights up only when a call was recorded." }), diagram(st), h("div", { class: "dm-controls" }, [button]), note);
  for (const e of s.registry) {
    root.append(h("article", { class: "dm-card" }, [
      h("h3", {}, [document.createTextNode(`${e.siteId} `), chip(e.status)]),
      h("p", { class: "dm-note", text: `Origin ${e.origin}. Network ${e.networkUrl}.` }),
      h("p", {}, e.capabilities.length ? [document.createTextNode("Published capabilities: "), ...e.capabilities.map((/** @type {string} */ c) => code(c))] : [document.createTextNode(e.status === "not_checked" ? "Not checked yet. Use Check peers now." : `No capabilities known${e.reason ? `: ${e.reason}` : ""}. It cannot be consulted.`)]),
      h("p", { class: "dm-note", text: e.lastCheckedAt ? `Last checked ${when(e.lastCheckedAt)}.${e.brand ? ` Brand: ${e.brand}.` : ""}` : "Never checked in this visit." }),
    ]));
  }
  root.append(h("h2", { text: "Recorded communications" }));
  const comms = page.state.comms;
  root.append(comms.length ? h("div", { class: "dm-scroll" }, [table(document, "Every recorded request and its outcome", ["Started", "Incident", "Peer", "Capability", "Outcome", "Code", "Duration"], comms.map((/** @type {any} */ c) => [when(c.startedAt), c.incidentId, c.peerSiteId, c.capability, chip(c.outcome), c.errorCode || "", `${c.durationMs ?? 0} ms${c.testControl ? " (test control)" : ""}`]))]) : h("p", { text: "No partner request has been made in this browser yet. Ask the assistant to investigate an incident, and allow or decline each contact on the card." }));
}
