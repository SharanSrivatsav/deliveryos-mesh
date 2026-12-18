# Inference plan

Phase 1, Pass 2, deliverable C. Draft for the entrant's review. Written 2026-12-15 (UTC) on top of commit `4c7010c`. Labels are defined in `docs/architecture.md` section 1. "Runtime" means `skills/agentify-website/runtime/` at `be495ff`, read from the local clone. Line numbers are from that checkout.

## 1. What is required

| Requirement | Source | Label |
| --- | --- | --- |
| The Project must be "available free of charge and without any restriction ... until the Judging Period ends". This text is unchanged. | Rules line 106; matrix T1 | SOURCED |
| "Judges will have their own LLM keys. Fallback is optional." This is an organizer comment in another entrant's thread, not a rule. Rules line 106 is unchanged. Basis of D-5 as revised on 2026-12-15. | `docs/validation/2026-12-15-devpost-discussions.txt` lines 7-10 and 278-281 (entrant-copied file, no URL or capture time) | SOURCED |
| "A site MAY publish a default router and model that work without a visitor-supplied key." | Spec section 4, quoted in `docs/organizer-qa.md` Q5 | SOURCED |
| A BYOK key "remains in the caller's browser and is attached only to model requests sent to the selected router". It must never appear in URLs, manifests, prompts, action arguments, traces, analytics or peer requests. | Spec section 4, quoted in `docs/research-report.md` section f and SEC-23 | SOURCED |
| A scripted or deterministic no-model mode, clearly labeled and never presented as live AI. D-5 as revised on 2026-12-15 makes it an optional stretch. The master prompt still asks for it, and `docs/decisions.md` D-5 lists that conflict. | Master prompt section 11; D-5 | SOURCED |
| Q5 is PARTLY answered: judges bring their own keys and a fallback is optional. Whether a publisher-funded router is acceptable is not answered. | `docs/organizer-qa.md` | SOURCED |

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

## 3. Mode 1: SCRIPTED (optional stretch, first scope cut)

**Status changed on 2026-12-15 (D-5 revised, `docs/decisions.md`).** Scripted mode is no longer the default judge path, because judges bring their own keys (section 1). It is an OPTIONAL stretch and the FIRST scope cut. IP-S1 no longer gates site code. The rest of this section describes the design in case scripted mode is kept.

### 3.1 What it is

A deterministic program that speaks the same chat-completions format a model router does. It answers every model call with a scripted step. The runtime, the consent card, the peer manifests, the bridge reads and the validator all run for real. Only the decisions and the wording are scripted.

| Element | Design | Label |
| --- | --- | --- |
| Where it runs | A service worker on each site's own origin. It answers requests to one fixed path, `/scripted-router/v1/...`, and passes every other request through untouched. No server is involved. | NOT TESTED; feasibility UNVERIFIED (IP-S1, optional, no longer a gate) |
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

**Not a gate (revised 2026-12-15).** IP-S1 runs only if the entrant keeps scripted mode. It no longer gates any site code. If it runs, it can share the SPIKE-1 test deployment (`docs/hosting-plan.md` section 8.1). Output goes to `docs/validation/<date>-ip-s1.txt`.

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

This section applies only if scripted mode is kept. Scripted mode needs `mock: true` on the submitted site, while the skill says "`mock: false` for a real site" (section 2). An organizer wrote that the Stage 1 check "follows the spec, not `build_network.mjs`" and that `build_network.mjs` "can flag things the spec allows". That lowers the risk without settling it (SOURCED: discussions file lines 188 and 236; JUDGMENT on the effect). JUDGMENT: `mock: true` is the honest flag for a scripted router. Declaring it `publisher_funded` instead would make the settings panel say the site pays for an AI, which is false. ASSUMPTION: Stage One does not fail on `mock: true` alone, because the spec allows a default router (section 1). Whether automated judging reads it as "not a real site" is UNKNOWN. A follow-up question to the organizers is drafted as Q5a in `docs/organizer-qa.md`. It is not posted and is UNANSWERED. Decision IP-D1 records this. If adopted, it gets an entry in `docs/decisions.md`.

## 4. Mode 2: BYOK (the judge path)

Judges bring their own keys: "Judges will have their own LLM keys. Fallback is optional." This is an organizer comment, not a rule. Rules line 106 is unchanged (SOURCED: discussions file lines 7-10 and 278-281). So BYOK is the path judges will use, and it is gated by BYOK-1 (section 4.1).

| Point | Label |
| --- | --- |
| The visitor opens the runtime's "AI model settings" panel, pastes a key or uses Connect with OpenRouter or Otari, and selects "Save and start". | SOURCED (skill `bundle_and_hosting.md`, "Serving and trying it") |
| Chat then goes to `byok_router` or the router the visitor chose. Our code never reads, stores, logs or forwards the key (SEC-23). | SOURCED for runtime behavior (`runtime/README.md` lines 170-177); NOT TESTED for ours |
| Whether adding a key on a `mock: true` site switches to `byok_router` as it does on a publisher-funded site. `engine.js` `selectTopRouter` (lines 65-86) suggests a real key upgrades the route. | ASSUMPTION; NOT TESTED (IP-S1 checks it) |
| Called peers run on the visitor's key, so the visitor pays for their model calls too. The consent card names each peer before contact. | SOURCED (section 2) |
| Default model `alibaba/qwen3.8-flash`, the template's model. Whether it reliably returns exactly one contract JSON object is unknown. | SOURCED (agent-development-guidelines section 7); O-2 UNKNOWN |
| A live-model indicator names the provider and model whenever a real model is in use. | NOT TESTED (ui-design-standards section 3) |
| On a hosted site the runtime keeps the key in that site's own browser storage. On `localhost` and `127.0.0.1` it copies keys into a cookie that every port on that host can read, so no real key is entered in local runs. Local checks use the template's scripted model in Node tests, and live-model checks run on deployed HTTPS origins. | SOURCED (skill, "Serving and trying it"; architecture-standards section 9); the local-run policy is JUDGMENT |

### 4.1 Gate BYOK-1: BYOK works from a static site with at least two providers

**State on 2026-12-18: OPEN, not passed.** Output is in `docs/validation/2026-12-18-byok-1.txt` (no key material). OpenRouter: the connect flow worked, then the free models returned HTTP 429 (INCONCLUSIVE). Anthropic direct: NOT TESTED, no key and no budget. The partner step with a live model: NOT TESTED. The steps below stay as the test plan.

The gate was planned for **Friday 2026-12-18**, with SPIKE-1 (`docs/hosting-plan.md` section 8.1) and on the same test deployment. The output must contain no key, no key prefix and no image of a key field.

1. A test page boots the unmodified runtime from the current checkout (`docs/validation/2026-12-15-runtime-head.txt`) with a one-agent network and one `website_` read action. It is a test page, not site code.
2. The entrant picks two providers for which they hold personal keys, for example hosted Otari, OpenRouter, OpenAI or Anthropic. The runtime documents these (SOURCED: skill `bundle_and_hosting.md`, "Providers and other things to warn about"). Which two is for the entrant to decide. Use keys with a low spending limit.
3. For each provider, use a fresh browser profile on the deployed HTTPS test origin, never on loopback (architecture-standards section 9). Enter the key in the AI model settings panel, select Save and start, and send one message that needs the read action. Record:
   - the provider and model;
   - whether a reply arrived;
   - whether the tool call ran;
   - any error text, with key material removed.
4. With the two SPIKE-1 origins, have one test page call the other as a partner on the same key. Record that the consent card appeared and the partner network ran on the visitor's key (SOURCED expectation: `runtime/engine.js` line 108).
5. Delete the saved setup (Advanced settings, Delete setup), close the tab, and revoke or cap the keys.

**Pass** means both providers return a reply with a successful tool call, and step 4 works for at least one of them. If a provider fails, record why and try another one. If every provider fails, D-5 must be revisited, because scripted mode would be needed again. That is the entrant's decision.

## 5. Mode 3: FUNDED (not planned)

Not planned since 2026-12-15 (D-5 revised). Judges bring their own keys, and "apparently all the credits have already been claimed" (SOURCED: discussions file lines 7-10 and 266-269). The design notes below stay for reference.

| Point | Label |
| --- | --- |
| A small proxy the entrant controls, such as a Cloudflare Worker, holds the provider key as a server secret. The manifest sets `publisher_funded: true` with `base_url` pointing at the proxy. | SOURCED (skill, "Paying for visitors' model calls") |
| The proxy must enforce a hard spending cap (also set on the provider key), a per-visitor limit such as per IP, a model allow-list, a `max_tokens` it sets itself, and a request-size limit. When a limit is hit it answers 429 with a plain-text message. It never forwards a browser `Authorization` header. | SOURCED (same section); SEC-24 |
| It cannot coexist with scripted mode as a keyless option (section 2 consequence). Choosing it replaces scripted mode as the default. | SOURCED (code reading); NOT TESTED |
| When the cap is reached, a judge gets the 429 message and needs a key to continue. That conflicts with "no judge-supplied key". | JUDGMENT |
| Otari credits could fund it, but credits are "limited to the first 100 registrants" (official README) and Q5 asks about limits. No design depends on them. | SOURCED (README, via `docs/research-report.md` section f) |

**Decision IP-D3: do not build the proxy.** BYOK is the judge path, and scripted mode is an optional stretch.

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
| IP-D0 | D-5 revised: BYOK is the judge path. Scripted mode is an OPTIONAL stretch and the FIRST scope cut. | Accepted 2026-12-15 (entrant's instruction); `docs/decisions.md` | ACCEPTED |
| IP-D1 | Use `mock: true` with a same-origin scripted router on the submitted site, despite the skill's "`mock: false` for a real site" | Only if scripted mode is kept and IP-S1 passes. Record it in `docs/decisions.md`. | JUDGMENT |
| IP-D2 | Fallback if IP-S1 fails: F1 runtime mock or F2 DevOps-only | Only if scripted mode is kept and IP-S1 fails | UNDECIDED |
| IP-D3 | Build the funded proxy | No. Judges bring their own keys, and the Otari credits are claimed (section 5). | ACCEPTED |
| IP-D4 | Which BYOK default router and model | Keep the template's hosted Otari and `alibaba/qwen3.8-flash` as the pre-filled default until O-2 is measured. Judges can pick another provider in the panel. | JUDGMENT |

## 8. Open items

| ID | Item | Label |
| --- | --- | --- |
| BYOK-1 | BYOK works from a static site with at least two providers (section 4.1). Gate on Friday 2026-12-18 with SPIKE-1. Result so far: OpenRouter INCONCLUSIVE (HTTP 429 on free models), Anthropic NOT TESTED, no passing provider (`docs/validation/2026-12-18-byok-1.txt`). | OPEN |
| IP-S1 | Whether a service-worker scripted router works with the unmodified runtime (section 3.3). Optional, and no longer a gate. | UNVERIFIED |
| IP-O1 | The exact request and response format the runtime uses with a router (streaming, tool calls) | UNVERIFIED |
| IP-O2 | Whether automated judging treats `mock: true` as a problem. Drafted as Q5a, not posted. | UNKNOWN |
| IP-O3 | Token cost of one investigation with a real model | UNKNOWN |
| O-2 | Whether a live model emits exactly one valid contract object | UNKNOWN |
| Q5 | Organizer answer on scripted mode and funded routers | UNANSWERED |
