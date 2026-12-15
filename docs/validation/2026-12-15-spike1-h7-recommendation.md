# SPIKE-1 result and H-7 recommendation

Written 2026-12-15 (UTC). Raw evidence is in `docs/validation/2026-12-15-spike1-*.txt` and in the folder `2026-12-15-spike1-site/` (the exact deployed content and the check scripts). Tested commit `cf1af30`, working tree dirty with these new evidence files. Labels: OBSERVED means a saved command output shows it. NOT TESTED means no run exists.

## What was run

| Item | Result |
| --- | --- |
| Cloudflare Pages, project `deliveryos-spike-pages`, `_headers` with block 1 (CORS removal) | Deployed. OBSERVED. |
| Cloudflare Pages control, `deliveryos-spike-pages-control`, same files without block 1 | Deployed. OBSERVED. |
| Workers Static Assets, default `html_handling` | **NOT DEPLOYED.** Failed twice: the account has no `workers.dev` subdomain, and wrangler cannot register one non-interactively. |
| Workers Static Assets, `html_handling: none` | **NOT DEPLOYED.** Same reason. |

## Pages findings (OBSERVED)

| Check | Result | Evidence |
| --- | --- | --- |
| `_headers` supported | Yes | `-spike1-pages.txt` section A |
| Default CORS header | Pages adds `Access-Control-Allow-Origin: *` to **every** path, including redirects and `/runtime/sandbox-worker.js`. | `-spike1-pages-control.txt` section A |
| Block 1 removes it | Yes. With block 1, only the six agent files carry `*`. `/data/other.json`, `/styles.css`, `/js/app.js`, `/`, the redirects and the sandbox worker have none. | `-spike1-pages.txt` section A |
| CORS only on the six agent files | Yes, all six return `Access-Control-Allow-Origin: *` and `application/json`. | same |
| Sandbox CSP | `/runtime/sandbox-worker.js` carries exactly `default-src 'none'; script-src blob:; connect-src 'none'; worker-src 'none'`, and no `*`. | same |
| Page CSP does not leak | The `/` rule applies to `/` only. `/index.html` redirects (308) to `/`. The sandbox worker and `bridge/` do not receive the page CSP. | same |
| No framing header on `bridge/` | None sent. | same |
| `/` serves `index.html` | Yes, 200. | section C |
| Real 404 | With a `404.html` present, `/missing.json`, `/missing-page` and `/missing/deep/path.js` return 404. | section B |
| `.html` redirect | `/bridge/action-bridge.html` returns 308 to `/bridge/action-bridge`, which returns 200. `/index.html` returns 308 to `/`. No off switch found. | sections A and D |
| Clients | curl, Node `fetch`, Go, a Python-requests-style agent, Chrome-like and empty user-agents get 200. **Python's default `urllib` user-agent gets 403 with `error code: 1010`.** | `-spike1-pages.txt` section E; `-spike1-pages-botcheck.txt` |

## What is not known

1. **Workers Static Assets was never tested.** Nothing in this report compares Pages with Workers on evidence. The hosting plan's claims about Workers (404 behavior, `html_handling` and `/`, the Browser Integrity Check) stay SOURCED or ASSUMPTION, NOT TESTED.
2. Whether the runtime and `check_partner.mjs` follow the 308 on `bridge/action-bridge.html`. `check_partner.mjs` follows same-origin redirects up to 5 (SOURCED: `check_partner.mjs` `MAX_REDIRECTS`), but that was not run against these files because they are empty stubs. It is checked on the real Testing deploy.
3. Whether the 1010 block on Python's default `urllib` also applies to Workers, or to automated judge tooling that uses it. Judging "may use automated AI-driven analysis" (rules section 6). Whether such tooling uses that user-agent is UNKNOWN.
4. Whether Pages removes content by itself over time. The plan says deployments are kept regardless of age (SOURCED, hosting plan S-4). Not re-observed here.

## Recommendation for H-7 (JUDGMENT)

**Cloudflare Pages.**

Reasons:
- Every check that matters for Stage One and for our security requirements passed on Pages with the planned `_headers`: SEC-17 (CORS only on six files), SEC-18 (exact sandbox CSP), SEC-19 (no framing header on `bridge/`), a real 404, and `/` serving the index. All OBSERVED.
- Pages projects are separate sites, because `pages.dev` is a public suffix (OBSERVED earlier, `2026-12-15-hosting-headers.txt` section 2). Workers on one account would share one `workers.dev` site (SOURCED, hosting plan S-27), which weakens D-2.
- The known Pages costs are now measured and workable: block 1 is required and works, and a `404.html` is required and works.
- Workers has no evidence at all in this run, so choosing it would rest on assumptions.

Costs of choosing Pages that remain:
- The `.html` to extensionless 308 on `bridge/` cannot be turned off. Probably harmless (see item 2 above), proven only on the Testing deploy.
- Python's default `urllib` user-agent is blocked by the host's bot check (item 3).
- New Pages projects have a 48-hour limit (SOURCED, hosting plan S-4). Create all four early.
- Cloudflare's own guidance steers new static sites to Workers (SOURCED, S-7). Pages is not announced as deprecated in anything read for this plan, but that was not re-checked today.

If you prefer evidence on Workers first: register a `workers.dev` subdomain (Cloudflare dashboard, Workers onboarding), tell me the name, and I will run the two Workers deployments and the same checks before you decide. The configs and scripts are ready in `2026-12-15-spike1-site/`.

## Test projects in the entrant's Cloudflare account

- Pages: `deliveryos-spike-pages` (https://deliveryos-spike-pages.pages.dev), `deliveryos-spike-pages-control` (https://deliveryos-spike-pages-control.pages.dev).
- Workers: none created.

Deleting them is the entrant's choice. They contain only the stub files listed in the spike folder. Neither holds a key or any project data.
