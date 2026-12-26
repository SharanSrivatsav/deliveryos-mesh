// @ts-check
// Automated accessibility checks of the four sites in headless Chrome, served locally. It does NOT replace
// a screen-reader test by a person. Usage: node tools/a11y-check.mjs [--out <file>]
// Checks per screen: page language, one h1, main and nav or header, accessible names of controls (from the
// browser's accessibility tree), visible focus while tabbing, text contrast (4.5:1, or 3:1 for large text)
// and horizontal overflow at 320 CSS pixels. Exit 0 no findings, 1 findings, 2 could not run.
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const REF = join(ROOT, "reference", "agentic-web");
const CHROME_DIR = pathToFileURL(join(REF, "tests", "linking", "chrome")).href;
const { CdpClient } = await import(`${CHROME_DIR}/cdp_client.mjs`);
const { ChromeLauncher } = await import(`${CHROME_DIR}/chrome_launcher.mjs`);
const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
if (!existsSync(CHROME)) { console.log("Chrome not found"); process.exit(2); }
const DEVOPS_ROUTES = ["#/command", "#/deployments", "#/incidents", "#/investigation/INC-0007", "#/mesh", "#/audit", "#/settings"];
const SITES = [["deliveryos-devops", 8111, DEVOPS_ROUTES], ["deliveryos-testing", 8112, [""]], ["deliveryos-repo", 8113, [""]], ["deliveryos-tasks", 8114, [""]]];
const sleep = (/** @type {number} */ ms) => new Promise((r) => setTimeout(r, ms));

/** Runs in the page: structure, contrast and overflow findings. */
const PAGE_CHECK = `(() => {
  const out = [];
  if (document.documentElement.lang !== "en") out.push("html lang is not en");
  if (document.querySelectorAll("h1").length !== 1) out.push("h1 count " + document.querySelectorAll("h1").length);
  if (!document.querySelector("main")) out.push("no main landmark");
  if (!document.querySelector("nav, header")) out.push("no header or nav landmark");
  const rgb = (s) => { const m = /rgba?\\(([^)]+)\\)/.exec(s); if (!m) return null; const p = m[1].split(/[ ,\\/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const backgroundOf = (e) => { for (let n = e; n; n = n.parentElement) { const s = getComputedStyle(n); const c = rgb(s.backgroundColor); if (c && c.a > 0.9) return c; if (s.backgroundImage !== "none") return null; } return rgb(getComputedStyle(document.body).backgroundColor); };
  const seen = new Set();
  for (const e of document.querySelectorAll("body *")) {
    if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
    if (!e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    if (e.closest("[disabled], svg, option")) continue;
    const s = getComputedStyle(e); const fg = rgb(s.color); const bg = backgroundOf(e);
    if (!fg || !bg || fg.a < 0.9) continue;
    const a = lum(fg), b = lum(bg); const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    const px = parseFloat(s.fontSize); const large = px >= 24 || (px >= 18.66 && Number(s.fontWeight) >= 700);
    const key = (e.className || e.tagName) + "|" + s.color + "|" + bg.r + bg.g + bg.b;
    if (ratio < (large ? 3 : 4.5) && !seen.has(key)) { seen.add(key); out.push("contrast " + ratio.toFixed(2) + " on " + e.tagName.toLowerCase() + "." + String(e.className).split(" ")[0] + " \\"" + e.textContent.trim().slice(0, 40) + "\\""); }
  }
  return out;
})()`;

const FOCUS_CHECK = `(() => { const e = document.activeElement; if (!e || e === document.body) return null; const s = getComputedStyle(e); const shown = (s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0) || s.boxShadow !== "none"; return { shown, what: e.tagName.toLowerCase() + "." + String(e.className).split(" ")[0] + " " + (e.textContent || e.getAttribute("aria-label") || e.id || "").trim().slice(0, 30) }; })()`;

const findings = [], passes = [];
const servers = SITES.map(([site, port]) => spawn(process.execPath, [join(REF, "skills", "agentify-website", "scripts", "serve_site.mjs"), join(ROOT, "sites", String(site)), "--port", String(port)], { stdio: "ignore" }));
const profile = mkdtempSync(join(tmpdir(), "dm-a11y-"));
const chrome = new ChromeLauncher(CHROME, 9784, profile, join(profile, "chrome.log"));
let cdp = null;
try {
  await sleep(1500);
  await chrome.start();
  cdp = await CdpClient.connect(9784);
  const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank" });
  const { sessionId: sid } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
  for (const d of ["Page", "Runtime", "Accessibility"]) await cdp.send(`${d}.enable`, {}, sid);
  const size = (/** @type {number} */ width) => cdp.send("Emulation.setDeviceMetricsOverride", { width, height: 900, deviceScaleFactor: 1, mobile: false }, sid);
  for (const [site, port, routes] of SITES) {
    await size(1280);
    await cdp.send("Page.navigate", { url: `http://127.0.0.1:${port}/` }, sid);
    await sleep(2500);
    for (const route of /** @type {string[]} */ (routes)) {
      const where = `${site} ${route || "/"}`;
      const found = [];
      await size(1280);
      if (route) { await cdp.evaluate(sid, `location.hash = ${JSON.stringify(route)}; 'ok'`); await sleep(500); }
      await cdp.evaluate(sid, `document.querySelectorAll('details').forEach((d) => { d.open = true; }); window.scrollTo(0, 0); document.activeElement?.blur(); 'ok'`);
      await sleep(200);
      found.push(...(await cdp.evaluate(sid, PAGE_CHECK)));
      const { nodes } = await cdp.send("Accessibility.getFullAXTree", {}, sid);
      const unnamed = nodes.filter((/** @type {any} */ n) => !n.ignored && ["button", "link", "textbox", "combobox", "checkbox", "spinbutton", "radio", "DisclosureTriangle"].includes(n.role?.value) && !String(n.name?.value || "").trim());
      if (unnamed.length) found.push(`controls with no accessible name: ${unnamed.map((/** @type {any} */ n) => n.role.value).join(", ")}`);
      const hidden = new Set();
      let stops = 0;
      for (let i = 0; i < 70; i++) {
        for (const type of ["keyDown", "keyUp"]) await cdp.send("Input.dispatchKeyEvent", { type, key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 }, sid);
        const f = await cdp.evaluate(sid, FOCUS_CHECK);
        if (!f) continue;
        stops += 1;
        if (!f.shown) hidden.add(f.what);
      }
      if (!stops) found.push("nothing receives focus with Tab");
      if (hidden.size) found.push(`no visible focus on: ${[...hidden].slice(0, 6).join(" ; ")}`);
      await size(320);
      await sleep(250);
      const wide = await cdp.evaluate(sid, "document.documentElement.scrollWidth");
      if (wide > 321) found.push(`horizontal scrolling at 320 px: page is ${wide} px wide`);
      if (found.length) findings.push(...found.map((x) => `${where}: ${x}`)); else passes.push(where);
    }
    // Provider configuration: the panel's defaults for a pasted key. The keys are fake shapes built here; none is saved.
    await size(1280);
    const typeKey = (/** @type {string} */ k) => cdp.evaluate(sid, `(() => { const e = document.getElementById("ns-key"); if (!e) return null; e.value = ${JSON.stringify(k)}; e.dispatchEvent(new Event("input", { bubbles: true })); return { model: document.getElementById("ns-model").value, router: document.getElementById("ns-router").value, key: e.value.length }; })()`);
    const google = await typeKey("AIza" + "x".repeat(35));
    const router = await typeKey("sk-or-v1-" + "0".repeat(64));
    const okGoogle = google && /generativelanguage/.test(google.router) && google.model === "models/gemini-3.5-flash-lite";
    const okOther = router && /openrouter/.test(router.router) && !/gemini/.test(router.model);
    const report = `${site} provider defaults: Google key -> ${google?.router} ${google?.model}; OpenRouter key -> ${router?.router} ${router?.model}`;
    if (okGoogle && okOther) passes.push(report); else findings.push(report);
    await typeKey("");
  }
} catch (error) {
  findings.push(`check could not finish: ${error instanceof Error ? error.message : String(error)}`);
} finally {
  try { cdp?.close(); } catch {}
  try { await chrome.stop(); } catch {}
  for (const s of servers) s.kill();
  try { rmSync(profile, { recursive: true, force: true }); } catch {}
}
const lines = ["Automated accessibility check (headless Chrome, local serve). NOT a screen-reader test.", `time (UTC): ${new Date().toISOString()}`,
  ...passes.map((p) => `PASS  ${p}`), ...findings.map((f) => `FINDING  ${f}`), "", `${passes.length} screens clean, ${findings.length} findings`];
const at = process.argv.indexOf("--out");
if (at > 0) writeFileSync(process.argv[at + 1], lines.join("\n") + "\n");
console.log(lines.join("\n"));
process.exit(findings.length ? 1 : 0);
