// AC-mesh-foundation-7.2: recompute the WCAG contrast of every text and component token pair from
// shared/ui/tokens.css, so a token change cannot silently regress (ui-design-standards section 7).
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "./corpus.mjs";

const css = readFileSync(join(ROOT, "shared", "ui", "tokens.css"), "utf8");
const tok = Object.fromEntries([...css.matchAll(/--dm-([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})/g)].map((m) => [m[1], m[2]]));

function lum(hex) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const SURFACES = ["bg-canvas", "bg-surface", "bg-raised", "bg-overlay"];

test("AC-mesh-foundation-7.1 the tokens file defines every surface, text and status token", () => {
  for (const n of [...SURFACES, "text-primary", "text-secondary", "text-muted", "ok", "warn", "danger", "info", "predict", "border-strong", "focus"]) assert.ok(tok[n], n);
});

test("AC-mesh-foundation-7.2 text and status tokens reach 4.5:1 on every surface", () => {
  for (const t of ["text-primary", "text-secondary", "text-muted", "ok", "warn", "danger", "info", "predict"]) {
    for (const s of SURFACES) assert.ok(ratio(tok[t], tok[s]) >= 4.5, `${t} on ${s}: ${ratio(tok[t], tok[s]).toFixed(2)}`);
  }
});

test("AC-mesh-foundation-7.2 component borders and the focus ring reach 3:1 on every surface", () => {
  for (const t of ["border-strong", "focus"]) for (const s of SURFACES) assert.ok(ratio(tok[t], tok[s]) >= 3, `${t} on ${s}: ${ratio(tok[t], tok[s]).toFixed(2)}`);
});

test("AC-mesh-foundation-7.2 each site: its own greys keep every token readable, and its accent works", () => {
  for (const site of ["devops", "testing", "repo", "tasks"]) {
    const own = readFileSync(join(ROOT, "sites", `deliveryos-${site}`, "styles.css"), "utf8");
    const local = { ...tok, ...Object.fromEntries([.../:root \{[^}]*\}/.exec(own)[0].matchAll(/--dm-([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})/g)].map((m) => [m[1], m[2]])) };
    for (const s of SURFACES) {
      for (const t of ["text-primary", "text-secondary", "text-muted", "ok", "warn", "danger", "info", "predict", "accent-text"]) assert.ok(ratio(local[t], local[s]) >= 4.5, `${site}: ${t} on ${s}: ${ratio(local[t], local[s]).toFixed(2)}`);
      for (const t of ["border-strong", "focus"]) assert.ok(ratio(local[t], local[s]) >= 3, `${site}: ${t} on ${s}: ${ratio(local[t], local[s]).toFixed(2)}`);
    }
    assert.ok(ratio("#ffffff", local.accent) >= 4.5, `${site}: white on ${local.accent}: ${ratio("#ffffff", local.accent).toFixed(2)}`);
  }
});

test("AC-mesh-foundation-7.2 the measured values match the document (spot check)", () => {
  assert.ok(Math.abs(ratio(tok["text-primary"], tok["bg-canvas"]) - 15.40) < 0.05);
  assert.ok(Math.abs(ratio(tok["border-strong"], tok["bg-raised"]) - 3.88) < 0.05);
});
