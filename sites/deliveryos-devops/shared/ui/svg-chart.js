// copied from shared/ui/svg-chart.js sha256:9ccfe8df116abb6ecf6d62c85deb9d08e0170b52b1180b801cf980d3d73466df by tools/sync-shared.mjs. Do not edit; edit the source.
// @ts-check
// A hand-written SVG bar chart from real data only (decision D-12, no chart library).
// Every chart has a title, axis labels, units and a text summary. The caller adds a
// "show as table" control that gives screen readers the same numbers.
import { el } from "./dom.js";

const NS = "http://www.w3.org/2000/svg";

/** @param {Document} doc @param {string} name @param {Record<string, string | number>} attrs @param {string} [text] */
function svgEl(doc, name, attrs, text) {
  const node = doc.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text !== undefined) node.textContent = text;
  return node;
}

/**
 * Build a bar chart.
 * @param {Document} doc
 * @param {{title: string, unit: string, xLabel: string, labels: string[], values: number[], summary: string}} spec
 * @returns {HTMLElement} a figure holding the SVG and the summary text
 */
export function barChart(doc, spec) {
  const width = 560;
  const height = 220;
  const pad = { l: 44, r: 12, t: 16, b: 56 };
  const max = Math.max(1, ...spec.values);
  const innerW = width - pad.l - pad.r;
  const innerH = height - pad.t - pad.b;
  const step = innerW / Math.max(1, spec.values.length);
  const svg = svgEl(doc, "svg", { viewBox: `0 0 ${width} ${height}`, role: "img", "aria-labelledby": "chart-title chart-desc", class: "dm-chart" });
  svg.append(svgEl(doc, "title", { id: "chart-title" }, spec.title));
  svg.append(svgEl(doc, "desc", { id: "chart-desc" }, spec.summary));
  svg.append(svgEl(doc, "line", { x1: pad.l, y1: pad.t, x2: pad.l, y2: pad.t + innerH, class: "dm-axis" }));
  svg.append(svgEl(doc, "line", { x1: pad.l, y1: pad.t + innerH, x2: pad.l + innerW, y2: pad.t + innerH, class: "dm-axis" }));
  for (let tick = 0; tick <= max; tick += Math.max(1, Math.ceil(max / 4))) {
    const y = pad.t + innerH - (tick / max) * innerH;
    svg.append(svgEl(doc, "text", { x: pad.l - 6, y: y + 4, "text-anchor": "end", class: "dm-tick" }, String(tick)));
  }
  spec.values.forEach((value, i) => {
    const h = (value / max) * innerH;
    const x = pad.l + i * step + step * 0.15;
    svg.append(svgEl(doc, "rect", { x, y: pad.t + innerH - h, width: step * 0.7, height: Math.max(h, value > 0 ? 1 : 0), class: value > 0 ? "dm-bar dm-bar-fail" : "dm-bar" }));
    svg.append(svgEl(doc, "text", { x: x + (step * 0.7) / 2, y: pad.t + innerH + 14, "text-anchor": "end", transform: `rotate(-35 ${x + (step * 0.7) / 2} ${pad.t + innerH + 14})`, class: "dm-tick" }, spec.labels[i]));
  });
  svg.append(svgEl(doc, "text", { x: pad.l + innerW / 2, y: height - 4, "text-anchor": "middle", class: "dm-axis-label" }, spec.xLabel));
  svg.append(svgEl(doc, "text", { x: 12, y: pad.t + innerH / 2, "text-anchor": "middle", transform: `rotate(-90 12 ${pad.t + innerH / 2})`, class: "dm-axis-label" }, spec.unit));
  const fig = el(doc, "figure", { class: "dm-figure" });
  fig.append(svg, el(doc, "figcaption", { text: spec.summary }));
  return fig;
}
