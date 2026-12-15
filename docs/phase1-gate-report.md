# Phase 1 gate report

Written 2026-12-15 (UTC) at the end of Phase 1 Pass 3, on `1ab5072` plus uncommitted Pass 3 changes. Labels follow `docs/architecture.md` section 1. **This report asks the entrant to approve the end of Phase 1. Phase 2 does not start without that approval** (`docs/master-prompt.md` section 16).

No application code exists. Nothing in this report is VERIFIED except the rows that already cite saved evidence (section 5).

## 1. What Phase 1 delivered

| Deliverable | Files | State |
| --- | --- | --- |
| Steering | `.kiro/steering/`, 9 files | Pass 1; Step 0 of Pass 3 aligned two of them with D-5 revised |
| Evidence contract v1.0.0 | `specs/evidence-contract.md`, `.schema.json` | Pass 1; EV-1 to EV-3 VERIFIED |
| Design docs | `docs/architecture.md`, `sequence-diagrams.md`, `inference-plan.md`, `data-model.md`, `delivery-health-model.md`, `hosting-plan.md` | Pass 2 |
| Kiro specs | `.kiro/specs/<name>/requirements.md`, `design.md`, `tasks.md` for mesh-foundation, testing-site, devops-site, repo-site, tasks-site, cross-site-integration, demo-and-release | Pass 3, 21 files |
| Hooks proposal | `docs/hooks-proposal.md` | Pass 3, proposals only, none installed |
| Decision log | `docs/decisions.md` | Pass 3, full rewrite |
| Organizer Q&A | `docs/organizer-qa.md` | Q1, Q3, Q4 unanswered; Q5 partly; Q6 answered; Q7 and Q5a drafted, not posted |

**Not delivered in Phase 1, moved on purpose.** Contract v1.1.0 with `metrics[]` (DH-1) is task MF-13 in Phase 2, because it is dropped if the health score is cut. The compliance matrix was updated in Step 0 only; it has no rows yet for the Pass 3 specs. JUDGMENT: spec rows add little until tasks produce evidence.

## 2. Task 0a: SPIKE-1, Cloudflare Pages versus Workers Static Assets

| Item | Detail |
| --- | --- |
| Purpose | Evidence for H-7: which Cloudflare product serves the four sites |
| When | Friday 2026-12-18, before Phase 2 ends |
| Owner | The entrant deploys. The assistant prepares the folder and commands. |
| Precondition | A personal Cloudflare account with two-factor sign-in, created by the entrant (hackathon-compliance: personal accounts, no employer resources) |
| Steps | `docs/hosting-plan.md` section 8.1, steps 1 to 6: a tiny folder with `index.html`, `404.html`, `agent-manifest.json` (`{}`), `.well-known/nsdeploy.json` (`{}`), `bridge/action-bridge.html`, an empty `runtime/sandbox-worker.js` and the draft `_headers`; deploy as one Pages project and one Worker; `curl -sS -I` on six paths; a missing `.json` path; the manifest fetched by curl, Node `fetch` and Python `urllib` |
| Pass | Every row of the comparison table in hosting-plan section 4 is filled from the output |
| Output | `docs/validation/2026-12-18-spike-1.txt` |
| Blocks | testing-site TS-6 and everything after it. TS-1 to TS-5 do not need it. |
| State | NOT STARTED |

## 3. Task 0b: BYOK-1, BYOK from a static site with at least two providers

### 3.1 What the runtime supports (read from `runtime/llm.js` and neighbors at `be495ff`)

| Finding | Source | Label |
| --- | --- | --- |
| The client is "a direct fetch to any OpenAI-compatible endpoint (LiteLLM, OpenRouter, vLLM, Ollama, Docker Model Runner, or the demo mock router)" | `runtime/llm.js` lines 50-51 | SOURCED |
| It sends `POST <baseUrl>/chat/completions` with `stream: true` | lines 85, 93, 127 | SOURCED |
| The key goes only in `Authorization: Bearer <key>` | line 122; comment lines 52-53 | SOURCED |
| For host `api.anthropic.com` it adds `anthropic-dangerous-direct-browser-access: true` | lines 124-125 | SOURCED |
| A real router with no key, or the placeholder `demo`, is refused with a message to open AI model settings | line 75 | SOURCED |
| `browser://mock` answers locally with "(mock)" text and never calls a provider | lines 16-45, 101 | SOURCED |
| Built-in connect flows name the routers `https://openrouter.ai/api/v1` and `https://api.otari.ai/api/v1` (EU: `https://eu.api.otari.ai/api/v1`) | `runtime/openrouter-connect.js` line 29; `runtime/otari-connect.js` lines 50 and 55 | SOURCED |
| "The browser calls the LLM router directly, so the router must allow CORS. OpenAI, OpenRouter, LiteLLM and hosted Otari work. Anthropic's API works too, because `runtime/llm.js` sends Anthropic's browser opt-in header, unless the Anthropic organization refuses browser calls." | skill `references/bundle_and_hosting.md` lines 250-253 | SOURCED |

**Provider list for BYOK-1.**

| Provider | Usable for judges on an HTTPS site | Label |
| --- | --- | --- |
| Hosted Otari | Yes, if its CORS allows the origin; it is the template default (IP-D4) | SOURCED as working (skill); NOT TESTED for us |
| OpenRouter | Same | SOURCED; NOT TESTED |
| OpenAI | Same. Named in the skill, not in `llm.js`. | SOURCED (skill); NOT TESTED |
| Anthropic | Same, unless the visitor's Anthropic organization refuses browser calls | SOURCED; NOT TESTED |
| LiteLLM | Only if the visitor runs or has a public LiteLLM endpoint | SOURCED; JUDGMENT on judge use |
| vLLM, Ollama, Docker Model Runner | Local servers. JUDGMENT: not a judge path; an HTTPS page calling `http://localhost` may also be blocked by the browser. | SOURCED as compatible; UNVERIFIED in a browser |

**Providers chosen by the entrant on 2026-12-15: OpenRouter and Anthropic direct**, each with a personal key and a low spending limit (`docs/decisions.md` section 4). Anthropic direct works unless the entrant's Anthropic organization refuses browser calls. That is UNKNOWN until the gate runs. If either fails, record why and try another provider, as `docs/inference-plan.md` section 4.1 says.

### 3.2 The gate

| Item | Detail |
| --- | --- |
| When | Friday 2026-12-18, on the SPIKE-1 deployments |
| Owner | The entrant, who holds the keys (OpenRouter and Anthropic direct). The assistant prepares the test page and never sees a key. |
| Steps | `docs/inference-plan.md` section 4.1, steps 1 to 5: a test page with the unmodified runtime, one agent and one `website_` read; per provider, a fresh browser profile on the HTTPS test origin, Save and start, one message that needs the read; then one test page calls the other as a partner; then delete the setup and revoke or cap the keys |
| Pass | Both providers reply with a successful tool call, and the partner call works for at least one |
| Fail | Record why, try another provider. If every provider fails, D-5 goes back to the entrant. |
| Output | `docs/validation/2026-12-18-byok-1.txt`, with no key, key prefix or key-field image |
| Blocks | testing-site TS-7 and every live-model measurement |
| State | NOT STARTED |

## 4. First three testing-site tasks, and what must come before them

Phase 2 starts with three mesh-foundation tasks that the testing-site tasks depend on. Order:

| Order | Task | Depends on | Produces |
| --- | --- | --- | --- |
| 1 | MF-1 runtime byte check `tools/check-runtime.mjs` | none | `<date>-mf-1-check-runtime.txt` |
| 2 | MF-2 `.gitattributes` with LF | none | `<date>-mf-2-eol.txt` |
| 3 | MF-3 clock, ids, errors, logger in `shared/` | none | `<date>-mf-3-helpers.txt` |
| 4 | **TS-1** scaffold `sites/deliveryos-testing/` from the skill's templates, copy `runtime/` unmodified after re-checking upstream, minimal `deliveryos_testing` network without a `cruse` block, build and `--check`, line-ending listing | MF-1, MF-2 | `<date>-ts-1-build.txt`; answers TS-O1 |
| 5 | **TS-2** Testing seed (16 runs, scenario records, INJ-4) and the analysis functions, with unit tests | MF-3 | `<date>-ts-2-seed.txt` |
| 6 | **TS-3** the four reads in `site-actions.js` and `bridge/bridge-actions.js`, `effect: "read"`, input checks in code, `callerOrigins` the local DevOps origin until H-7 | TS-2 | `<date>-ts-3-reads.txt` |

Acceptance criteria: AC-testing-site-1.1 to 1.3 and 1.5, 2.1 to 2.4, 3.1 to 3.3, 4.1 to 4.4 (`.kiro/specs/testing-site/requirements.md`). Details: `.kiro/specs/testing-site/tasks.md`.

## 5. Compliance rows relevant to Phase 1

| Row | State | Evidence |
| --- | --- | --- |
| EV-1, EV-2 | VERIFIED | `docs/validation/2026-12-14-evidence-contract-jsonschema.txt` |
| EV-3 | VERIFIED for `jsonschema` only; the browser validator is not run (MF-7) | same file |
| EV-4, EV-5 | VERIFIED, tooling only, on the official examples | `docs/validation/phase0/` |
| EV-6 | Diff saved; "editorial" is a reading of it | `docs/validation/phase0/` |
| EV-7 | VERIFIED | `docs/validation/phase0/` |
| DEC-1 | NEEDS CLARIFICATION (Q1, Q4 unanswered); safe option in force | none yet |
| DEC-2 to DEC-4, DEC-6, DEC-8 to DEC-13 | NOT STARTED: decisions recorded, no code | `docs/decisions.md` |
| DEC-5, T1 | NOT STARTED: BYOK-1 pending | `docs/decisions.md` D-5 |
| DEC-7 | IN PROGRESS: the contract requires `simulated: true` (EV-3); no seed or UI yet | same evidence file as EV-3 |
| O4 | Q6 answered yes (discussions lines 44-47); disclosure is a Phase 7 task (RL-9) | `docs/validation/2026-12-15-devpost-discussions.txt` |
| C1 | Credits claimed (discussions lines 266-269); no design depends on them | same file |
| P3 | State as in the matrix row; not re-checked in this pass. JUDGMENT: re-run `git log --reverse --format="%h %aI" | Select-Object -First 1` at the Phase 2 gate and save it. | none in this pass |

## 6. Decisions the entrant needs to make

1. **Approve the end of Phase 1**, or name what must change.
2. Create the Cloudflare account before Friday 2026-12-18. The BYOK-1 providers are chosen (OpenRouter and Anthropic direct).
3. H-1 to H-6 are ACCEPTED (2026-12-15). Confirm that no custom domain is bought (H-4, ASSUMPTION in `docs/decisions.md` section 3).
4. DV-O1, MF-O1, MF-O3, XS-O1, XS-O2 and RL-O1 are DEFERRED to the start of their specs. None blocks Dec 18 (`docs/decisions.md` section 7).
5. Confirm whether any Otari credits were received. If none, the independence declaration wording needs a fix.
6. Paste the live rules text (RULES-1). Post Q7 and Q5a if wanted.
7. Approve or reject each hook in `docs/hooks-proposal.md`.

## 7. Known stale texts

None known. The five texts that described scripted mode as the local or no-key path (agent-development-guidelines section 7, ui-design-standards section 3, architecture section 6, inference-plan section 4, the Q5a row and text in organizer-qa) were aligned with D-5 on 2026-12-15, after this report was first written. Recorded in `docs/decisions.md` D-5.
