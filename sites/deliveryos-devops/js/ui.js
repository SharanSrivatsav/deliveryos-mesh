// @ts-check
// The page shell: hash routing between the screens, the header, and the error banner. The page
// re-renders when App.page changes (a button, or an assistant action), and keeps focus on the same
// control by its data-key. Nothing is drawn that has not happened.
import { App } from "./page.js";
import { h, clear, chip, Notice } from "./views/widgets.js";
import { renderCommand, renderDeployments, renderIncidents } from "./views/overview.js";
import { renderInvestigation } from "./views/investigation.js";
import { renderMesh } from "./views/mesh.js";
import { renderAudit, renderSettings } from "./views/admin.js";

const ROUTES = [["command", "Command Center"], ["deployments", "Deployments"], ["incidents", "Incidents"], ["investigation", "Live Investigation"], ["mesh", "Mesh Network"], ["audit", "Audit Log"], ["settings", "Settings"]];

class Views {
  /** @param {string} sel @returns {HTMLElement} */
  static $(sel) { return /** @type {HTMLElement} */ (document.querySelector(sel)); }

  /** @param {string} text */
  static banner(text) { const e = Views.$("#dm-error"); e.textContent = text; e.hidden = false; }

  /** @returns {{name: string, id: string | null}} */
  static route() {
    const m = /^#\/([a-z]+)(?:\/([A-Za-z0-9._-]{1,40}))?$/.exec(location.hash);
    return m && ROUTES.some(([n]) => n === m[1]) ? { name: m[1], id: m[2] || null } : { name: "command", id: null };
  }

  static nav() {
    const { name } = Views.route();
    const ul = Views.$("#nav-list");
    clear(ul);
    for (const [key, text] of ROUTES) {
      const a = h("a", { text, attrs: { href: key === "investigation" ? "#/investigation/INC-0007" : `#/${key}` } });
      if (key === name) a.setAttribute("aria-current", "page");
      ul.append(h("li", {}, [a]));
    }
    ul.append(h("li", {}, [h("a", { text: "Ask the assistant", attrs: { href: "#assistant" } })]));
  }

  static meshDots() {
    const box = Views.$("#mesh-dots");
    clear(box);
    for (const e of App.page.getState().registry) box.append(h("span", { class: "dm-dot" }, [chip(e.status, e.siteId.replace("deliveryos-", ""))]));
  }

  /** @param {boolean} moveFocus */
  static render(moveFocus) {
    const root = Views.$("#view");
    const active = document.activeElement;
    const key = active instanceof HTMLElement ? active.dataset.key : undefined;
    const scrollY = window.scrollY;
    clear(root);
    const { name, id } = Views.route();
    const page = App.page;
    try {
      if (name === "command") renderCommand(root, page);
      else if (name === "deployments") renderDeployments(root, page);
      else if (name === "incidents") renderIncidents(root, page);
      else if (name === "investigation") renderInvestigation(root, page, id || "INC-0007");
      else if (name === "mesh") renderMesh(root, page);
      else if (name === "audit") renderAudit(root, page);
      else renderSettings(root, page);
    } catch (error) {
      Views.banner(`This screen could not be drawn: ${String(/** @type {any} */ (error)?.message || error).slice(0, 160)}. The rest of the page still works.`);
    }
    Views.nav();
    Views.meshDots();
    if (moveFocus) { const first = root.querySelector("h1"); if (first instanceof HTMLElement) { first.tabIndex = -1; first.focus(); } window.scrollTo(0, 0); return; }
    window.scrollTo(0, scrollY);
    if (key) { const again = root.querySelector(`[data-key="${CSS.escape(key)}"]`); if (again instanceof HTMLElement) again.focus({ preventScroll: true }); }
  }

  static start() {
    let queued = false;
    App.page.subscribe(() => { if (queued) return; queued = true; queueMicrotask(() => { queued = false; Views.render(false); }); });
    window.addEventListener("hashchange", () => { if (location.hash.startsWith("#/") || location.hash === "") { Notice.text = ""; Views.render(true); } });
    Views.render(false);
  }
}

window.addEventListener("error", (e) => Views.banner(`Something on this page failed: ${e.message}. The page keeps working where it can.`));
window.addEventListener("unhandledrejection", (e) => Views.banner(`Something on this page failed: ${String(e.reason && e.reason.message || e.reason).slice(0, 160)}. The page keeps working where it can.`));
try { Views.start(); } catch (error) { Views.banner(`The page could not start: ${String(/** @type {any} */ (error)?.message || error).slice(0, 160)}`); }
