// copied from shared/ui/dom.js sha256:1ffe80f24173838e8b2420ed10d5aca873241360f052fb1f40f283007bcb29cb by tools/sync-shared.mjs. Do not edit; edit the source.
// @ts-check
// DOM construction helpers. Untrusted strings are only ever set with textContent (SEC-02).
// This module never turns a string into markup. tools/repo-checks.mjs fails the build if it does.

/**
 * Create an element with optional class and text. Text always goes through textContent.
 * @param {Document} doc
 * @param {string} tag
 * @param {{class?: string, text?: string, attrs?: Record<string, string>}} [opts]
 * @param {(Node | string)[]} [children]
 * @returns {HTMLElement}
 */
export function el(doc, tag, opts = {}, children = []) {
  const node = doc.createElement(tag);
  if (opts.class) node.className = opts.class;
  if (opts.text !== undefined) node.textContent = opts.text;
  for (const [k, v] of Object.entries(opts.attrs || {})) node.setAttribute(k, v);
  for (const child of children) node.append(child);
  return node;
}

/** Remove all children. @param {Node} node */
export function clear(node) {
  while (node.firstChild) node.removeChild(node.firstChild);
}

/**
 * A table built from rows of plain values. Every cell is text.
 * @param {Document} doc
 * @param {string} caption
 * @param {string[]} columns
 * @param {(string | number | Node)[][]} rows
 * @returns {HTMLElement}
 */
export function table(doc, caption, columns, rows) {
  const t = el(doc, "table", { class: "dm-table" });
  t.append(el(doc, "caption", { text: caption }));
  const head = el(doc, "tr");
  for (const c of columns) head.append(el(doc, "th", { text: c, attrs: { scope: "col" } }));
  t.append(el(doc, "thead", {}, [head]));
  const body = el(doc, "tbody");
  for (const row of rows) {
    const tr = el(doc, "tr");
    for (const cell of row) {
      const td = el(doc, "td");
      if (typeof cell === "object") td.append(cell);
      else td.textContent = String(cell);
      tr.append(td);
    }
    body.append(tr);
  }
  t.append(body);
  return t;
}

const STATUS_ICON = {
  passed: "M3 8.5l3.2 3.2L13 5",
  failed: "M4 4l8 8M12 4l-8 8",
  skipped: "M4 8h8",
};

/**
 * A status chip with an icon AND a text label, never colour alone.
 * @param {Document} doc
 * @param {"passed" | "failed" | "skipped"} status
 * @returns {HTMLElement}
 */
export function statusChip(doc, status) {
  const chip = el(doc, "span", { class: `dm-status dm-status-${status}` });
  const svg = doc.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 16 16");
  svg.setAttribute("width", "14");
  svg.setAttribute("height", "14");
  svg.setAttribute("aria-hidden", "true");
  const path = doc.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", STATUS_ICON[status]);
  path.setAttribute("fill", "none");
  path.setAttribute("stroke", "currentColor");
  path.setAttribute("stroke-width", "2");
  path.setAttribute("stroke-linecap", "round");
  svg.append(path);
  chip.append(svg, doc.createTextNode(` ${status}`));
  return chip;
}
