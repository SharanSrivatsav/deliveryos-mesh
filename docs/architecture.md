# Architecture

Phase 1, Pass 2, deliverable C. Draft for the entrant's review. Written 2026-12-15 (UTC) on top of commit `4c7010c`. No site code exists yet.

Related documents:

- `docs/sequence-diagrams.md`: every flow in this file, step by step.
- `docs/inference-plan.md`: how model calls are made.
- `docs/data-model.md`: records, ids and seed data.
- `docs/delivery-health-model.md`: the health score.
- `docs/hosting-plan.md`: hosting.
- `specs/evidence-contract.md`: the message format.
- `.kiro/steering/architecture-standards.md`: the binding rules this file applies.

## 1. Labels

| Label | Meaning here |
| --- | --- |
| **SOURCED** | Quoted from or located in a named file: the spec at `fd872b9`, or the skill, runtime or examples at `be495ff`. It says what the file says, not what our site does. Web sources carry a URL and the date checked. |
| **OBSERVED** | A command was run and its output is saved under `docs/validation/`. The file is named. |
| **JUDGMENT** | The author's weighing of trade-offs. |
| **ASSUMPTION** | Taken as true for planning. Each one names what would confirm it. |
| **NOT TESTED** | A statement about how DeliveryOS will behave. No code exists, so every design statement in this file is NOT TESTED unless it says otherwise. Tables mark it per row. |
| **UNVERIFIED** | No source or test confirmed it. |
| **ACCEPTED** / **UNDECIDED** | Decision states, not claims. ACCEPTED means the entrant has decided, and the work it calls for may not be done yet. UNDECIDED means no decision yet. |

## 2. System overview

DeliveryOS Mesh is four static websites on four distinct origins, each with its own agent network. DevOps is the submitted URL and the only caller. Testing, Repo and Tasks are read-only peers (D-1, D-2, D-9). The data on every site is simulated (D-7).

```mermaid
flowchart LR
  V[Visitor's browser tab on the DevOps origin]
  subgraph DevOps["DevOps origin (submitted URL)"]
    P[Page and page object]
    R[Official runtime, unmodified]
    S[Store: localStorage or IndexedDB]
  end
  subgraph Peers["Three peer origins"]
    T[Testing files and bridge]
    G[Repo files and bridge]
    K[Tasks files and bridge]
  end
  M[Model router: BYOK, or optional scripted mode]
  V --> P
  P <--> R
  P <--> S
  R -- "fetch manifest and network JSON (CORS)" --> T
  R -- same --> G
  R -- same --> K
  R -- "hidden frame for shared reads" --> T
  R -- same --> G
  R -- same --> K
  R -- "model calls for DevOps AND peer agents" --> M
```

| Claim | Label |
| --- | --- |
| A peer's agents run in the caller's browser: spec section 3.2 heading, "The peer's agents run in the caller's browser". | SOURCED (spec, `fd872b9`) |
| A peer network runs on the caller's router. Runtime: "A partner network this site calls runs on `base_url` too" (`runtime/README.md` lines 172-173). `engine.js` line 108 returns the caller's router for a peer. | SOURCED (`be495ff`) |
| The partner's front agent runs "with only the request text: no chat history and no `sly_data`" (skill `references/linking.md` line 33). | SOURCED (`be495ff`) |
| Peers expose data to a caller only through their `bridge/bridge-actions.js` reads, in a frame on the peer's origin, for the caller origins they list. | SOURCED (skill `linking.md`, "Site tools"; summarized in `docs/research-report.md` section e) |
| Four distinct origins. Whether they are also four distinct sites depends on H-7: yes on `pages.dev`, no on one account's `workers.dev`. | OBSERVED (`docs/validation/2026-12-15-hosting-headers.txt` section 2) and `docs/hosting-plan.md` section 3.7 |

## 3. What runs where

| Thing | Where it runs or lives | Label |
| --- | --- | --- |
| DevOps agents | The visitor's browser, in the official runtime on the DevOps page | SOURCED (spec 3.2), NOT TESTED for our network |
| Testing, Repo and Tasks agents, when DevOps calls them | The same browser tab, on the DevOps origin's runtime, using the DevOps router | SOURCED (spec 3.2, `engine.js` line 108) |
| A peer's agents, when a visitor opens that peer directly | That peer's own page, runtime and router | SOURCED (skill `bundle_and_hosting.md`, "Mounting") |
| Peer records (test runs, commits, tasks) | Static data inside the peer's own bundle, read by the peer's own code | NOT TESTED |
| Peer shared reads | A hidden frame loading `bridge/action-bridge.html` from the peer origin | SOURCED (skill `bundle_and_hosting.md`, "Static hosting") |
| Orchestration, validation, RCA assembly, health scoring, approvals | DevOps page code (JavaScript modules), never a model | NOT TESTED |
| Incidents, investigations, communication history, approvals, audit log, settings | DevOps origin storage: `localStorage` or IndexedDB, key `deliveryos.deliveryos-devops.<store>`, each with `schemaVersion` | NOT TESTED (architecture-standards section 5) |
| Model calls | The router the DevOps runtime selects: BYOK, the judge path, or the optional scripted mode. No funded proxy is planned. | `docs/inference-plan.md` (D-5 revised 2026-12-15) |
| Anything after the tab closes | Nothing. Spec section 1.1: "The browser runtime operates for the lifetime of the page." | SOURCED (spec, quoted in `docs/research-report.md` section h) |

## 4. Anatomy of one site

Every site follows the skill's output layout (`architecture-standards.md` section 2). The parts:

| Part | Role | Label |
| --- | --- | --- |
| `index.html`, `styles.css`, `js/` | The product interface. `js/` exports one page object, `App.page`. Its methods are used by both the buttons and the actions. | NOT TESTED |
| `site-actions.js` | Registers the `website_*` actions the site's own agents may use. | NOT TESTED |
| `bridge/bridge-actions.js` | Peers only. The shared reads DevOps may run, with `callerOrigins` set to the DevOps origin only (SEC-20). | NOT TESTED |
| `<network>.hocon` and the generated `<network>.network.json` | The agent network. The JSON is built by `build_network.mjs` and never edited by hand. | SOURCED (skill), NOT TESTED for ours |
| `agent-manifest.json`, `links.json`, `agent-mcp.json`, `.well-known/*.json` | Public agent files, served with CORS (R-4 in `docs/hosting-plan.md`). | SOURCED (skill) |
| `runtime/` | The official runtime, byte for byte (D-4). | NOT TESTED (copy and byte check come in Phase 2) |
| `shared/` | Copied from the repository's `shared/`: the contract validator, content policy, design tokens, evidence card, logger, clock. A drift check guards the copies (D-13). | NOT TESTED |
| `data/` | The site's own slice of seed data, simulated (`docs/data-model.md` section 8). | NOT TESTED |
| Scripted router (service worker) | OPTIONAL stretch, and the first scope cut (D-5 revised). If built, it answers model calls in scripted mode on the site's own origin (`docs/inference-plan.md` section 3). | NOT TESTED. Feasibility UNVERIFIED (IP-S1, optional, no longer a gate). |

## 5. DevOps components

| Component | What it does | Owner | Label |
| --- | --- | --- | --- |
| Incident manager | Creates an incident from a failed pipeline run or a case for scenarios 2 and 3. Holds its state machine (`docs/data-model.md` section 4). | Page code | NOT TESTED |
| Peer registry | Fetches each peer's public manifest, shows identity and published capabilities, and runs no agent. Where capabilities are published is open (contract O-1). | Page code | NOT TESTED |
| Investigation planner | The DevOps agent proposes which peers to consult and why, from the failing stage and published capabilities. Page code records the plan before any call, and the timeline shows any divergence. | Agent plus page code | NOT TESTED |
| Request composer | Action `website_compose_peer_request` (effect `write`: it records the request as pending in the page's own history, which is not consequential). It mints `requestId`, `correlationId` and `timestamp` and returns the envelope string. The agent passes the string unchanged to the peer tool. | Page code | NOT TESTED |
| Peer response recorder | Action `website_record_peer_response` (effect `write`, same reason). It takes `requestId` and the answer text, and hands it to the validator. The text is relayed by the model, not proof of the peer's exact words. Section 7.2 explains why the action exists. | Page code | NOT TESTED |
| Validator and content policy | Contract schema plus rules S-1 to S-11 (`specs/evidence-contract.md` sections 5 to 7). Accepts or quarantines. | `shared/` code | NOT TESTED |
| Call deadline | A timer per pending request. When it fires, page code writes a `caller_synthesized` `timeout` response (SEC-27). | Page code | NOT TESTED |
| Evidence store | Holds only validated findings and recommendations, per correlation. | Page code | NOT TESTED |
| RCA builder | Assembles root cause, confidence, impact and next steps from validated findings. Every statement cites finding ids. Model prose is shown apart and labeled "model-written, unverified". | Page code with model prose beside it | NOT TESTED |
| Health engine | `docs/delivery-health-model.md`. It is the second scope cut if the schedule slips, after the scripted mode (DH-1, D-5). | Page code | NOT TESTED |
| Approval gate | `approveAndRollback(approvalId)`: the only path to the simulated rollback (SEC-11 to SEC-14). | Page code | NOT TESTED |
| Audit log | Append-only records of approvals, rejections, escalations, executions and every cross-site call. | Page code | NOT TESTED |
| Timeline | Built only from events that happened: history records plus runtime trace events (section 9). | Page code | NOT TESTED |

DevOps agent tools (proposal): `website_get_incident`, `website_get_pipeline_run`, `website_compose_peer_request`, `website_record_peer_response` (its text is relayed by the model, not proof of the peer's exact words), and one partner tool per peer, named by the peer's full network URL. No agent holds a tool that approves, rolls back, assigns or escalates (D-8, SEC-13). NOT TESTED.

## 6. Analyst sites

| Rule | Label |
| --- | --- |
| Every action is `effect: "read"`. No `write`, no `irreversible`. | NOT TESTED (agent-development-guidelines section 3) |
| The front agent answers with exactly one contract JSON object and nothing else. Whether a live model does this reliably is open (contract O-2). | NOT TESTED; O-2 UNKNOWN |
| Code computes counts, joins and workload arithmetic in the shared reads. The model selects findings, labels and wording. | NOT TESTED |
| A visitor can open each peer directly, browse its data and ask its agent. That path uses the peer's own page and runtime, with the visitor's BYOK key (the optional scripted mode, if built, would be the only keyless option). | NOT TESTED |
| A "requests served" view on a peer depends on whether the bridge frame's storage is visible to the peer's own page. On `pages.dev` the frame is third-party, so its storage is ASSUMED to be partitioned and invisible to the peer's page. If so, the view shows an honest notice instead of counts. | ASSUMPTION; UNVERIFIED (architecture-standards section 10) |

## 7. The cross-site call path

### 7.1 Steps

1. The DevOps agent calls `website_compose_peer_request`. Page code returns the envelope: one JSON line of at most 2,048 bytes, with `summary` first (NOT TESTED).
2. The agent calls the peer tool with that string as `request`. The runtime checks the peer origin against `allowed_peers`: "the runtime refuses every other origin that this site's network asks for" (SOURCED, skill `bundle_and_hosting.md`, "The manifest").
3. The runtime shows the consent card with the partner's label, its host and the first 140 characters of the request (SOURCED, skill `linking.md` line 17; `runtime/ui.js` line 978).
4. On consent, the runtime fetches the peer's `agent-manifest.json` and network JSON over CORS, and runs the peer front agent in this tab, on the DevOps router (SOURCED, spec 3.2, `engine.js` line 108).
5. The peer agent calls its shared reads. They execute in a hidden frame on the peer origin and return the peer's own data (SOURCED, skill `linking.md`).
6. The peer agent writes one contract JSON object. The runtime returns it to the DevOps agent's model as the tool result, as `{"cruse":1,"text":...}` (SOURCED, skill `linking.md` step 6, quoted in the contract, section 1 row 6).
7. The DevOps agent calls `website_record_peer_response` with the `requestId` and the answer text. That text is relayed by the model, not proof of the peer's exact words. Page code validates it and either accepts it into the evidence set or quarantines it (NOT TESTED).
8. If no valid record arrives before the deadline, page code writes a `caller_synthesized` response with the matching error (NOT TESTED).

### 7.2 What page code can and cannot see

This is the weakest point of the design, so it is stated plainly.

- **Superseded for evidence by XS-D6 (2026-12-27):** a partner's response now travels as named private data between the two sites' code, and the model sees only the validated findings. The bullets below describe the earlier design.
- **The peer's answer reaches the DevOps model before our code can validate it.** The runtime hands it to the model as a tool result (step 6). Site code is not in that path. We do not modify the runtime (D-4), so we cannot filter it there. Contract open item O-4 asks whether a hook exists. Until one is found, assume none. (SOURCED, `specs/evidence-contract.md` section 7; containment in section 8 below.)
- **Page code does not receive the full answer from the runtime on its own.** The runtime publishes its trace on `window.__nsweb.trace` (`runtime/index.js` line 113), a `TraceBus` that dispatches each event (`runtime/trace.js` line 22). For a partner call it records only `responsePreview: result.text.slice(0, 300)` (`runtime/engine.js` line 675), and for a network run `answerPreview: result.text.slice(0, 300)` (line 615). 300 characters cannot hold a response of up to 16,384 bytes. (SOURCED, `be495ff`. What the events contain at run time is NOT TESTED.)
- **So the full answer reaches page code only if the DevOps agent passes it to `website_record_peer_response`, and what arrives there is relayed by the model, not proof of the peer's exact words.** If the optional scripted mode is built, its script is designed to copy the text exactly, but that is still a relay, not proof (NOT TESTED). With a live model, the model might shorten, alter or omit it, or skip the call after reading a hostile answer. Rule S-5 catches changed ids, not changed words. The trace preview gives a 300-character cross-check of the start of the text (NOT TESTED). How faithfully a live model copies the answer is UNKNOWN (open item A-1).
- **What page code can see reliably** is that a partner call started and ended, and when. It gets this from trace spans `remote_fetch` (`engine.js` lines 472 and 494) and `remote_call` (lines 650 and 675). The timeline and the call deadline use these. Whether the span fields carry an error status for a failed call is UNVERIFIED (A-2).

## 8. Containment: what a hostile answer can and cannot do

JUDGMENT: detection is a heuristic and can miss, so the design assumes a hostile string reaches a model (SEC-08) and limits the damage.

| What an attacker wants | Why it fails | Label |
| --- | --- | --- |
| Trigger the rollback | No agent has a rollback tool. The action is not in `actions.agentTools` or any agent's `tools`. Only a trusted click on Approve calls `approveAndRollback`, which checks an approval record bound to the evidence snapshot. | NOT TESTED (SEC-11 to SEC-14; a test must fail with the gate removed) |
| Approve, assign or escalate | These are UI operations with no agent tool. | NOT TESTED |
| Plant false evidence | Only records that pass the validator and content policy enter the evidence set. The UI renders evidence from structured fields with `textContent`. | NOT TESTED; content policy is a heuristic |
| Rewrite the RCA narrative | The model's prose is shown apart, labeled "model-written, unverified", and never counted as evidence. | NOT TESTED |
| Hide that it happened | Every minted request ends as a recorded response, either validated, quarantined or synthesized. Quarantined raw text is shown escaped and clipped. | NOT TESTED |
| Run code in the page | Untrusted strings are never rendered as markup (SEC-02). There is no `eval`, and page CSP comes from `docs/hosting-plan.md`. | NOT TESTED |
| Drain a key or credit | Calls are bounded by the runtime budget: 4 partner calls, 1 per partner network, 24 agent calls, 90 s per visitor message. | SOURCED (skill `linking.md`, `network_design.md`, via architecture-standards section 8) |

What containment does **not** stop: a hostile answer can still mislead the DevOps model's prose, waste the message's call budget, or make the model skip recording. The UI shows each of these as missing or unverified evidence, never as a fact (JUDGMENT).

## 9. Observability

| Source | Used for | Label |
| --- | --- | --- |
| Communication history (DevOps store) | Every request, every response (validated, quarantined or synthesized) and every consent decision, with `correlationId`, timestamps and duration | NOT TESTED |
| Runtime trace bus | Real start and end times of peer fetches and calls. Only 300-character previews. | SOURCED (`engine.js` lines 472-494, 650-675) |
| Audit log | Human decisions and executions | NOT TESTED |
| Developer log | `shared/` logger ring buffer of 500 entries, with no secrets | NOT TESTED (coding-conventions section 5) |

The timeline shows an entry only when its event happened. Nothing is animated in advance (product-vision, principle 4).

## 10. State and persistence

| Store | Key | Survives reload | Label |
| --- | --- | --- | --- |
| Seed data | Static files in each bundle | Yes, always the same baseline | NOT TESTED |
| Incidents, investigations, history, approvals, audit, settings | `deliveryos.deliveryos-devops.<store>`, `schemaVersion` | Yes, in that browser, until Reset demo data or the visitor clears storage | NOT TESTED |
| BYOK key | The runtime's own storage. Our code never reads it (SEC-23). | Per the runtime | SOURCED (skill `bundle_and_hosting.md`, "Serving and trying it") |
| Anything shared between visitors | None. Static hosting has no shared state. | n/a | SOURCED (spec 1.1, via `docs/research-report.md` section h) |

Stored state is treated as untrusted on load. It is versioned and falls back to the seed (SEC-05, SEC-29). NOT TESTED.

## 11. Hosting and inference in one paragraph each

**Hosting.** Cloudflare is the primary host, with the product UNDECIDED between Pages and Workers Static Assets (H-7, decided by SPIKE-1 before Phase 2 ends). GitHub Pages is the fallback, usable only before the submission is final. No fallback can rescue the submitted URL after January 11, 2027, 8:00 am PT. Details and sources: `docs/hosting-plan.md` sections 4 and 6.

**Inference (D-5 revised 2026-12-15).** "Judges will have their own LLM keys. Fallback is optional." That is SOURCED from an organizer comment (`docs/validation/2026-12-15-devpost-discussions.txt` lines 7-10, an entrant-copied file). It is not a rule, and rules line 106 is unchanged. BYOK is the judge path, gated by BYOK-1 on Friday 2026-12-18 with SPIKE-1. The labeled scripted mode is an OPTIONAL stretch and the first scope cut. No publisher-funded router is planned. Details: `docs/inference-plan.md`.

**No coded tools (H-8).** The entrant's instruction of 2026-12-15 sets H-8 to "no coded-tool bundle". No site ships one, so the runtime's sandbox worker never starts (`runtime/sandbox.js` lines 36-38 and 66-67, OBSERVED in `docs/validation/2026-12-15-hosting-headers.txt` section 4). `docs/hosting-plan.md` section 9 records the decision.

## 12. Interoperability: official, simulated, not implemented

| Feature | How | Label |
| --- | --- | --- |
| Public agent manifest and network JSON per site | Official files, built with `build_network.mjs` | NOT TESTED |
| Cross-site calls | Official partner tools, `allowed_peers`, consent card, runtime-run peer networks | NOT TESTED |
| Peer data access | Official bridge shared reads | NOT TESTED |
| Private context across sites | Not used. No `allow` block and no `slyData` (SEC-15). | NOT TESTED |
| Evidence contract | Our payload inside ordinary answer text. It is not part of the spec. | SOURCED (`specs/evidence-contract.md` header) |
| Capability discovery | From published manifests. The machine-readable format is open (O-1). | UNKNOWN |
| CI/CD, repository, test and task data | Simulated seed data. Not real integrations. | NOT TESTED |
| Rollback | Simulated, labeled SIMULATED | NOT TESTED |
| WebMCP, A2A, MCP server | Not implemented. `agent_mcp.available: false`. | SOURCED (README: WebMCP is future work) |
| Optional read-only GitHub adapter | Not in the baseline (product-vision) | n/a |

## 13. Open items

| ID | Item | Label |
| --- | --- | --- |
| A-1 | How faithfully a live model copies a peer answer into `website_record_peer_response`. The recorded text is relayed by the model, not proof of the peer's exact words. Measure in Phase 2 with a real model, and compare against the 300-character trace preview. | UNKNOWN |
| A-2 | Whether trace span fields mark a failed or refused partner call, so the timeline and deadline can react without the model. | UNVERIFIED |
| A-3 | Whether a hostile answer can stop the DevOps agent from calling the recorder. If it can, the deadline produces a synthesized record. That is safe, but the evidence is lost. | NOT TESTED |
| A-4 | Whether page code can see the visitor's consent decision through the trace bus (`docs/sequence-diagrams.md` diagram 8) | UNVERIFIED |
| O-1 to O-5 | Contract open items (`specs/evidence-contract.md` section 11) | UNKNOWN |
| H-7 | Cloudflare Pages or Workers Static Assets (`docs/hosting-plan.md` section 9) | UNDECIDED |
| H-8 | Coded-tool bundle: none, per the entrant's instruction of 2026-12-15. Recorded in `docs/hosting-plan.md` section 9. | Decided by the entrant |
| BYOK-1 | BYOK works from a static site with at least two providers (`docs/inference-plan.md` section 4.1). It is a gate on Friday 2026-12-18, run with SPIKE-1. | NOT TESTED |
| IP-S1 | Whether the scripted router can be a service worker the unmodified runtime talks to (`docs/inference-plan.md` section 3.3). It is optional and no longer gates site code (D-5 revised). | UNVERIFIED |
| DH-1 | Peer inputs to the health score. ACCEPTED 2026-12-15 by the entrant: contract v1.1.0 adds `metrics[]` (`docs/delivery-health-model.md` section 6). The schema change is not made yet. The health score is the second scope cut, after the scripted mode. | ACCEPTED |
| A-5 | Stage 1 "checks that the page asks before an irreversible one" (discussions file line 243). The registered `irreversible` rollback action therefore needs a confirmation dialog in `site.js` as well as the Approve flow. | SOURCED (entrant-copied file); NOT TESTED |
