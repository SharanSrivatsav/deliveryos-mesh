# DeliveryOS Testing

The Quality Analyst of DeliveryOS Mesh, an entry to the Open Agentic Web Challenge. It owns simulated test runs and results for three fictional projects, shows them on a page, and answers other DeliveryOS sites through an agent network. **All data is simulated.** Nothing here is connected to a real CI system.

Live: https://deliveryos-testing.pages.dev (Cloudflare Pages, decision H-7).

## What it does

- A page with the 16 simulated test runs, run details, failures over time (SVG charts with a table alternative), and the recurring and flaky tests with the runs used. A run is **recurring** when its test failed in at least 3 of its last 4 runs, and **flaky** when it both passed and failed on one commit. Counts, joins and these patterns are computed by code.
- An assistant in the page. The visitor brings an AI provider key (BYOK) and enters it in the settings panel. The key stays in the browser and goes only to the provider the visitor picks.
- A network `deliveryos_testing` with one front agent, `quality_analyst`, and six read-only actions. This site has **no write and no irreversible action**, so no confirmation dialog can open here.
- Evidence for other DeliveryOS sites. When DevOps asks, the agent returns one JSON object that follows `specs/evidence-contract.md` v1.0.0. **That object is built by code from the records, and it travels to DevOps as private data, so no model copies it** (decisions TS-D1, XS-D6). It is rule-based analysis, not model analysis.

## Network URL and what a caller gets

`https://deliveryos-testing.pages.dev/deliveryos_testing`

A caller fetches the public files, shows its visitor a consent card that names this site, and runs the network in the caller's own browser on the caller's key. The caller gets only the reads in `bridge/bridge-actions.js`, and only if the caller's page origin is listed in `callerOrigins` (exact origins, never `*`). Capabilities are published as manifest tags: `testing.analyze_failures`, `testing.failure_history`, `testing.runs_for_change`.

## Run it locally

From the repository root, with Node 22 or newer:

```text
node reference/agentic-web/skills/agentify-website/scripts/serve_site.mjs sites/deliveryos-testing --port 8102 --open-as localhost
```

Open http://localhost:8102/. Do not enter a real key on a loopback host that another local site shares: the runtime copies saved keys into a cookie that every port on that host can read.

## Build and check

```text
node tools/gen-testing-seed.mjs          # regenerates data/seed.js, deterministic
node tools/sync-shared.mjs               # copies shared/ into this site, with a hash header
node reference/agentic-web/skills/agentify-website/scripts/build_network.mjs deliveryos_testing.hocon --manifest agent-manifest.json   # run inside this folder
node tools/check-runtime.mjs deliveryos-testing
node --test "sites/deliveryos-testing/tests/*.test.mjs"
node tools/repo-checks.mjs
```

`deliveryos_testing.network.json`, `agent-mcp.json`, `.well-known/*` and `bridge/action-bridge.html` are generated. Edit the `.hocon` or the manifest and rebuild.

## Files

`index.html`, `styles.css`, `js/` (page, analysis, evidence builder), `site.js` and `site-actions.js` (assistant mount and actions), `bridge/bridge-actions.js` (reads shared with callers), `data/seed.js` (generated, simulated), `shared/` (copies of the shared modules, each with a source and hash line), `runtime/` (unmodified), `_headers`, `404.html`, `NOTICE.txt`, `tests/`.

## Hosting

Cloudflare Pages. `_headers` removes the platform's default CORS header everywhere, adds `Access-Control-Allow-Origin: *` to the six public agent files only, sets the sandbox CSP on `runtime/sandbox-worker.js`, and sets a page CSP on `/` only. Evidence: `docs/validation/2026-12-15-spike1-*.txt`.

## Limits, stated plainly

- Simulated data only. Nothing here measures real tests.
- The evidence travels as private data between the two sites' code (XS-D6), so a model cannot change it. The calling page still validates it and quarantines what fails.
- The page CSP allows these model providers only: api.otari.ai, otari.ai, openrouter.ai, api.anthropic.com, api.openai.com, generativelanguage.googleapis.com. A key for another provider is blocked by the browser on this site.
- The "requests served" view shows no number, because a request served to another site runs in that site's visitor's browser and this site has no server to count it.
- The bridge page redirects once (`bridge/action-bridge.html` to `bridge/action-bridge`), a Cloudflare Pages behavior that cannot be turned off. The runtime and `check_partner.mjs` follow it (`docs/validation/2026-12-15-e2e-linking-deployed.txt`).
- Cloudflare's bot check blocks Python's default `urllib` user-agent on this host (error 1010). curl, Node `fetch` and browsers are not blocked.
- A calling model still has to run the steps in order. It can skip one, and then no evidence arrives.

## Attribution

`runtime/` is an unmodified copy of the agentify-website runtime from https://github.com/cognizant-ai-labs/agentic-web at commit `3655714`, licensed Apache-2.0 (`runtime/LICENSE.txt`). See `NOTICE.txt`.
