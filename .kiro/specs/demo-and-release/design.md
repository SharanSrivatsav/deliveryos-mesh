# demo-and-release: design

Phase 1 Pass 3, 2026-12-15 (UTC). Labels follow `docs/architecture.md` section 1. Every statement about our sites is NOT TESTED.

## 1. Scenario controls

Each control calls `App.page.startScenario(id)`, which opens or reuses the seeded incident and sends the visitor's first message to `incident_commander` through the runtime, as if the visitor had typed it. The message text is shown in the chat. JUDGMENT: showing the message keeps it clear that a real agent turn follows, not a replay. The runtime's consent card still appears for each peer.

## 2. Options for showing failure paths on the deployed mesh (XS-O1, UNDECIDED)

| Option | What it shows | Honest? | Cost and risk |
| --- | --- | --- | --- |
| A. Local recording | Run the integration failure tests and the e2e failure case locally; show that in the video, labeled "local test run" | Yes, if labeled | Not demonstrable by a judge on the deployed site |
| B. Developer control on DevOps | "Simulated hostile response": a prepared answer fed through the validator | Yes, labeled simulated | Exercises validation and quarantine only, not the network failure |
| C. Real decline | The visitor declines the consent card | Yes, real | Covers `consent_declined` only |
| D. Short deadline | A Settings value lets the visitor set a very short peer deadline, so a real call times out on the page side | Yes, real page-side timeout | The runtime may still finish the call later; the UI already says so (SEC-27) |
| E. Extra unreachable peer origin in `allowed_peers` | A real unreachable call | Real, but the manifest would list an origin that never serves | JUDGMENT: risky for automated judging, which reads manifests literally (J3). Not recommended. |

Recommendation (JUDGMENT): B, C and D on the deployed site, and A for unreachable and policy denial, all labeled. The entrant decides.

## 3. End-to-end harness

- `tests/e2e/run.mjs` starts the four `serve_site.mjs` instances on the local origins in `cross-site-integration/design.md` section 1, launches Chrome headless with a temporary profile, `--proxy-server` and `--host-resolver-rules`, and drives it over the DevTools protocol with Node's built-in `WebSocket` client. ASSUMPTION: it is available without flags on Node v24.18.0, the version on this machine. UNVERIFIED until the harness runs. No Puppeteer or Playwright, so no dependency (SEC-28).
- Model: RL-O1. If the scripted mode is cut, the harness uses a loopback test router that returns fixed completions, only if the runtime's BYOK panel accepts its base URL. Otherwise the e2e test drives only what needs no model (navigation, Stage One files, approval gating) and the scenario runs in the Node integration tests instead. That limit is stated in the gate report.
- Assertions: plan recorded before calls, consent card shown per peer, history records for every request, RCA rendered from validated findings, rollback not run without Approve.

## 4. Deployment

| Step | Detail | Source |
| --- | --- | --- |
| Branch | `release`, fast-forwarded from `main` only at a gate, previews off | H-2 |
| Projects | `deliveryos-devops`, `deliveryos-testing`, `deliveryos-repo`, `deliveryos-tasks` | H-3 |
| Headers | `_headers` from `docs/hosting-plan.md` section 5.3, adapted if H-7 chooses Workers (section 5.5) | H-7 |
| Checks | HT-1 to HT-10 per origin, deployed `check_partner.mjs`, the official validation script if published | hosting-plan 8.2 |
| Account | Entrant's personal Cloudflare account with two-factor sign-in | E2, hackathon-compliance |

## 5. Claims and evidence

A table in `docs/submission-checklist.md` maps each planned claim (product-vision, "What we will claim") to the evidence file that supports it. A claim without a file is removed from the description and the video. The description also states the limits from "What we will not claim" that a judge might otherwise assume: simulated data, no real integrations, no WebMCP, write actions without a dialog, state per browser, and the peer-answer limit (SEC-10).

## 6. Video outline

Owned by `docs/submission-checklist.md`. Constraints repeated here: under 2 minutes, the entrant explaining, the browser on screen, no third-party trademarks or music, simulated data labeled on screen, nothing scripted shown as live AI. If text-to-speech narration is considered, the organizer comments in `docs/validation/2026-12-15-devpost-discussions.txt` lines 28-32 apply, and rules line 91 says the video "should include the Entrant explaining the Project". RULES-1 is still pending.
