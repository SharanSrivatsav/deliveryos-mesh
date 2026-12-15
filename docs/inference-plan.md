# Inference plan

Phase 1, Pass 2, deliverable C. Draft for the entrant's review. Written 2026-12-15 (UTC) on top of commit `4c7010c`. Labels are defined in `docs/architecture.md` section 1. "Runtime" means `skills/agentify-website/runtime/` at `be495ff`, read from the local clone. Line numbers are from that checkout.

## 1. What is required

| Requirement | Source | Label |
| --- | --- | --- |
| Judges can use the project free and without restriction, so no judge-supplied key. | Rules line 106 ("free of charge and without any restriction ... until the Judging Period ends"); matrix T1 | SOURCED |
| "A site MAY publish a default router and model that work without a visitor-supplied key." | Spec section 4, quoted in `docs/organizer-qa.md` Q5 | SOURCED |
| A BYOK key "remains in the caller's browser and is attached only to model requests sent to the selected router". It must never appear in URLs, manifests, prompts, action arguments, traces, analytics or peer requests. | Spec section 4, quoted in `docs/research-report.md` section f and SEC-23 | SOURCED |
| A scripted or deterministic no-model mode, clearly labeled and never presented as live AI. | Master prompt section 11; D-5 | SOURCED |
| Whether a scripted mode or a publisher-funded router is acceptable to the organizers is UNANSWERED (Q5). | `docs/organizer-qa.md` | SOURCED |

## 2. How the runtime chooses a router

| Fact | Where | Label |
| --- | --- | --- |
| The manifest's `llm_router` has `base_url`, `byok_router`, `mock` and `publisher_funded`. | Skill `bundle_and_hosting.md`, "The manifest" | SOURCED |
| A real router with no key is refused: `if (!this.mock && !this.publisherFunded && (!this.apiKey \|\| this.apiKey === "demo"))`. | `runtime/llm.js` line 75 | SOURCED |
| `base_url` of `browser://mock` selects the built-in mock, `browserMockCompletion`. It calls each tool once and answers with text that starts "(mock)". | `runtime/llm.js` lines 16-45, 101-103 | SOURCED |
| A router counts as mock only when it equals the declared `base_url` and the manifest has `mock: true`. | `runtime/engine.js` lines 41-48 (`isPublishedMockRouter`) | SOURCED |
| Responses from a mock router are marked `mock: true` and `verifiedReal: false` in what the runtime records. | `runtime/llm.js` lines 154-161 | SOURCED |
| `publisher_funded: true` makes the runtime call `base_url` with no key and no `Authorization` header. It is "Ignored when `mock` is true". | Skill `bundle_and_hosting.md`, "The manifest"; `runtime/README.md` lines 165-177 | SOURCED |
| When a visitor adds a key to a publisher-funded site, chat switches to `byok_router`, and the key is never sent to `base_url`. | `runtime/README.md` lines 170-177 | SOURCED |
| A partner network this site calls runs on the caller's router, so its model calls are paid for by the caller's mode. | `runtime/README.md` lines 172-173; `engine.js` line 108 | SOURCED |
| `boot()` accepts a `router` option (`routerOverride: opts.router \|\| tabSetup.router`). | `runtime/index.js` line 59 | SOURCED |
| The skill tells authors "`mock: false` for a real site". | Skill `bundle_and_hosting.md`, "The manifest" | SOURCED |

**Consequence, from reading those lines (NOT TESTED).** One manifest can name only one keyless router. It is either a mock router (`mock: true`) or a publisher-funded one, because `publisher_funded` is ignored when `mock` is true. Overriding the router at boot does not create a second keyless router: an override that is not the declared `base_url` is a "real router with no key" and is refused (llm.js line 75). So scripted mode and funded mode cannot both be keyless options on the same deployment. This is a reading of the code, to be confirmed in spike IP-S1.

## 3. Mode 1: SCRIPTED (the default no-key path)

### 3.1 What it is

A deterministic program that speaks the same chat-completions format a model router does. It answers every model call with a scripted step. The runtime, the consent card, the peer manifests, the bridge reads and the validator all run for real. Only the decisions and the wording are scripted.

| Element | Design | Label |
| --- | --- | --- |
| Where it runs | A service worker on each site's own origin. It answers requests to one fixed path, `/scripted-router/v1/...`, and passes every other request through untouched. No server is involved. | NOT TESTED; feasibility UNVERIFIED until gate IP-S1 (Friday 2026-12-18) |
| Manifest | `base_url` set to that path on the site's own origin, `mock: true`, and `byok_router` set to a real router (the template uses hosted Otari, `https://api.otari.ai/api/v1`). The build refuses equal `base_url` and `byok_router`. | SOURCED for the fields and the refusal (skill, "Paying for visitors' model calls"); NOT TESTED for ours |
| DevOps script | It follows the investigation plan in steps: read the incident, plan the peers from the failing stage and published capabilities, compose each request, call each peer, record each answer, and summarize. | NOT TESTED |
| Peer scripts | The same service worker also answers for Testing, Repo and Tasks agents, because a called peer runs on the caller's router (section 2). Each peer script calls that peer's shared reads and writes one contract JSON object from the structured results, using fixed templates. | NOT TESTED |
| Determinism | No randomness and no clock reads outside the `Clock` module. The same seed data and the same visitor choices give the same answers. | NOT TESTED (coding-conventions section 6) |
| Injection cases | The scripts repeat seeded hostile text where a naive agent would, so the content policy and containment are exercised in scripted mode too. | NOT TESTED |
| Code location | `shared/scripted-router/`, copied into each site with the drift check (D-13). | NOT TESTED |

### 3.2 How it is labeled

The exact wording is owned here (`ui-design-standards.md` section 3).

- **Header badge, always visible in scripted mode:** `SCRIPTED MODE`.
- **Banner on first view and in the assistant panel:** "Scripted mode. No AI model is running. A fixed script in your browser chooses each step and writes each answer from the records it reads. The calls to the other DeliveryOS sites are real. All data is simulated."
- **Every chat message in this mode** starts with `[scripted]`.
- **History and audit records** carry `inferenceMode: "scripted"` (`docs/data-model.md` section 5).
- **The runtime's own trace** marks these responses `mock: true` (section 2). The Developer view shows that flag.
- **Demo video:** the narration says which mode each clip uses. Scripted output is never described as AI.

All of these are NOT TESTED.

### 3.3 Spike IP-S1: can the scripted router work with the unmodified runtime?

**Gate.** IP-S1 runs on **Friday 2026-12-18**, together with SPIKE-1 (`docs/hosting-plan.md` section 8.1), **before any other site code is written**. No site's network, manifest or page code starts until both results are saved. Output goes to `docs/validation/2026-12-18-ip-s1.txt`. ASSUMPTION: the entrant has created the Cloudflare account by then, because SPIKE-1 needs it.

1. The runtime accepts a same-origin HTTPS `base_url` with `mock: true`, and calls `<base_url>/chat/completions` with no key. UNVERIFIED.
2. The service worker controls the page before `boot()` runs on the first visit, through `clients.claim()` and waiting for `navigator.serviceWorker.ready`. UNVERIFIED.
3. The response format the runtime parses: streaming or not, the chunk shape, and tool calls. To be read from `runtime/llm.js` and confirmed by a run. UNVERIFIED.
4. Whether `assertModelForRouter` (`runtime/llm.js` line 78) or a `/models` check refuses the scripted model name. UNVERIFIED.
5. Whether `build_network.mjs --check` accepts `mock: true` and a same-origin `base_url`. UNVERIFIED.
6. Whether a called peer's agents run on the scripted router and their bridge reads still run on the peer origin. SOURCED that they should (section 2). NOT TESTED.
7. Whether the consent card still appears in scripted mode. NOT TESTED.
8. Whether the page CSP can allow the service worker (`worker-src 'self'`) without loosening anything else (SEC-21). NOT TESTED.

**Pass** means items 1 to 7 hold on the SPIKE-1 test deployment and on a local two-origin run, with output saved. The spike uses a minimal scripted router and test pages, not site code.

### 3.4 If IP-S1 fails

| Fallback | What a judge would see | Label |
| --- | --- | --- |
| F1: the runtime's built-in mock (`base_url: "browser://mock"`, `mock: true`) | Real consent cards, real peer fetches and real bridge reads. The answers are "(mock)" text, not contract JSON, so every peer response is quarantined as `schema_invalid` and the RCA has no peer evidence. | SOURCED for the mock's behavior (llm.js lines 16-45); JUDGMENT: a weak demo but an honest one |
| F2: DevOps-only scripted analysis | DevOps page code analyses its own pipeline data with no model, and shows the peers as "not consulted in scripted mode". This loses the cross-site demonstration without a key. | JUDGMENT |

The choice between F1 and F2 is decision IP-D2, taken only if IP-S1 fails.

### 3.5 Departure from the skill's guidance

Scripted mode needs `mock: true` on the submitted site, while the skill says "`mock: false` for a real site" (section 2). JUDGMENT: `mock: true` is the honest flag for a scripted router. Declaring it `publisher_funded` instead would make the settings panel say the site pays for an AI, which is false. ASSUMPTION: Stage One does not fail on `mock: true` alone, because the spec allows a default router (section 1). Whether automated judging reads it as "not a real site" is UNKNOWN. A follow-up question to the organizers is drafted as Q5a in `docs/organizer-qa.md`. It is not posted and is UNANSWERED. Decision IP-D1 records this. If adopted, it gets an entry in `docs/decisions.md`.

## 4. Mode 2: BYOK (always available)

| Point | Label |
| --- | --- |
| The visitor opens the runtime's "AI model settings" panel, pastes a key or uses Connect with OpenRouter or Otari, and selects "Save and start". | SOURCED (skill `bundle_and_hosting.md`, "Serving and trying it") |
| Chat then goes to `byok_router` or the router the visitor chose. Our code never reads, stores, logs or forwards the key (SEC-23). | SOURCED for runtime behavior (`runtime/README.md` lines 170-177); NOT TESTED for ours |
| Whether adding a key on a `mock: true` site switches to `byok_router` as it does on a publisher-funded site. `engine.js` `selectTopRouter` (lines 65-86) suggests a real key upgrades the route. | ASSUMPTION; NOT TESTED (IP-S1 checks it) |
| Called peers run on the visitor's key, so the visitor pays for their model calls too. The consent card names each peer before contact. | SOURCED (section 2) |
| Default model `alibaba/qwen3.8-flash`, the template's model. Whether it reliably returns exactly one contract JSON object is unknown. | SOURCED (agent-development-guidelines section 7); O-2 UNKNOWN |
| A live-model indicator names the provider and model whenever a real model is in use. | NOT TESTED (ui-design-standards section 3) |
| On a hosted site the runtime keeps the key in that site's own browser storage. On `localhost` and `127.0.0.1` it copies keys into a cookie that every port on that host can read, so local runs use scripted mode only. | SOURCED (skill, "Serving and trying it"; architecture-standards section 9) |

## 5. Mode 3: FUNDED (optional, built only if Q5 allows it)

| Point | Label |
| --- | --- |
| A small proxy the entrant controls, such as a Cloudflare Worker, holds the provider key as a server secret. The manifest sets `publisher_funded: true` with `base_url` pointing at the proxy. | SOURCED (skill, "Paying for visitors' model calls") |
| The proxy must enforce a hard spending cap (also set on the provider key), a per-visitor limit such as per IP, a model allow-list, a `max_tokens` it sets itself, and a request-size limit. When a limit is hit it answers 429 with a plain-text message. It never forwards a browser `Authorization` header. | SOURCED (same section); SEC-24 |
| It cannot coexist with scripted mode as a keyless option (section 2 consequence). Choosing it replaces scripted mode as the default. | SOURCED (code reading); NOT TESTED |
| When the cap is reached, a judge gets the 429 message and needs a key to continue. That conflicts with "no judge-supplied key". | JUDGMENT |
| Otari credits could fund it, but credits are "limited to the first 100 registrants" (official README) and Q5 asks about limits. No design depends on them. | SOURCED (README, via `docs/research-report.md` section f) |

**Safe fallback while Q5 is unanswered: do not build the proxy.** Scripted mode stays the default, and BYOK stays available. If Q5 is answered yes, JUDGMENT: still keep scripted mode as the default unless the entrant accepts that a used-up cap leaves judges with no keyless path. That is decision IP-D3.

## 6. Cost and budget

| Mode | Who pays | Bound | Label |
| --- | --- | --- | --- |
| Scripted | Nobody | No model calls | NOT TESTED |
| BYOK | The visitor | Runtime budget per visitor message: 4 partner calls, 1 per partner network, 24 agent calls, 90 s | SOURCED (architecture-standards section 8) |
| Funded | The entrant | The proxy's caps (section 5), plus the runtime budget | SOURCED (skill) |

ASSUMPTION: one full investigation costs at most one visitor message's budget, because DevOps calls each peer once (agent-development-guidelines section 4). The token count is unmeasured until Phase 2.

## 7. Decisions

| ID | Decision | Recommendation | Label |
| --- | --- | --- | --- |
| IP-D1 | Use `mock: true` with a same-origin scripted router on the submitted site, despite the skill's "`mock: false` for a real site" | Yes, if IP-S1 passes. Record it in `docs/decisions.md`. | JUDGMENT |
| IP-D2 | Fallback if IP-S1 fails: F1 runtime mock or F2 DevOps-only | Decide only if IP-S1 fails | UNDECIDED |
| IP-D3 | Build the funded proxy | Not while Q5 is unanswered. If Q5 says yes, keep scripted as the default unless the entrant decides otherwise. | JUDGMENT |
| IP-D4 | Which BYOK default router and model | Keep the template's hosted Otari and `alibaba/qwen3.8-flash` until O-2 is measured | JUDGMENT |

## 8. Open items

| ID | Item | Label |
| --- | --- | --- |
| IP-S1 | Whether a service-worker scripted router works with the unmodified runtime (section 3.3). Gate on Friday 2026-12-18 with SPIKE-1, before any other site code. | UNVERIFIED |
| IP-O1 | The exact request and response format the runtime uses with a router (streaming, tool calls) | UNVERIFIED |
| IP-O2 | Whether automated judging treats `mock: true` as a problem. Drafted as Q5a, not posted. | UNKNOWN |
| IP-O3 | Token cost of one investigation with a real model | UNKNOWN |
| O-2 | Whether a live model emits exactly one valid contract object | UNKNOWN |
| Q5 | Organizer answer on scripted mode and funded routers | UNANSWERED |
