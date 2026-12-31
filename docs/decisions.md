# Decision log

Decisions that change what we build, which tools we use, or what we claim, with the alternatives rejected and why. Rewritten in full in Phase 1 Pass 3 (2026-12-15 UTC, deliverable F.3) on top of `1ab5072`. Until this rewrite, D-1 to D-13 lived only as rows `DEC-1` to `DEC-13` in `docs/compliance-matrix.md` section J, which stay as the compliance view. If the two disagree, this file states the decision and the matrix row is corrected.

Labels follow `docs/architecture.md` section 1. **Status** is one of: ACCEPTED (the entrant decided; the work may not be done), RECOMMENDED (proposed in a plan file, no explicit entrant acceptance recorded), UNDECIDED, or SUPERSEDED.

Entry format: ID, status, decision, alternatives rejected, reason, evidence or source.

## Index

| ID | Title | Status |
| --- | --- | --- |
| D-1 | One submitted URL, DevOps, passes Stage One alone | ACCEPTED (Q1, Q4 unanswered) |
| D-2 | Four distinct origins | ACCEPTED |
| D-3 | Manifest rules | ACCEPTED |
| D-4 | Official runtime unmodified | ACCEPTED |
| D-5 | BYOK is the judge path; scripted mode optional (revised 2026-12-15) | ACCEPTED |
| D-6 | Advisory recommendations, human Approve | ACCEPTED |
| D-7 | Synthetic data, labeled simulated | ACCEPTED |
| D-8 | Rollback is not an agent tool | ACCEPTED |
| D-9 | Star topology | ACCEPTED |
| D-10 | Hand-written browser validator | ACCEPTED |
| D-11 | JavaScript with JSDoc, no TypeScript | ACCEPTED |
| D-12 | Hand-written SVG, system fonts | ACCEPTED |
| D-13 | Shared code copied with a drift check | ACCEPTED |
| TOOL-1 | Dev-only Python contract check | ACCEPTED |
| H-1 to H-6 | Hosting choices | ACCEPTED (entrant, 2026-12-15) |
| H-7 | Cloudflare Pages or Workers Static Assets | DECIDED: Cloudflare Pages (entrant, 2026-12-15) |
| H-8 | No coded-tool bundle | DECIDED |
| BYOK-1 providers | OpenRouter and Anthropic direct | ACCEPTED (entrant, 2026-12-15) |
| IP-D0, IP-D3 | D-5 revised; no funded proxy | ACCEPTED |
| IP-D1, IP-D2, IP-D4 | Scripted router details; BYOK default | Conditional or JUDGMENT |
| DH-1 | Contract v1.1.0 `metrics[]` | ACCEPTED |
| Section 8 | Phase 2 decisions: TS-D1, TS-D2, D-11a, H-2a, TOOL-3 | ACCEPTED (H-2a confirmed by the entrant 2026-12-18) |
| Section 9 | Phase 2 review decisions (2026-12-18) | ACCEPTED |
| Section 7 | Open decisions raised by the Pass 3 specs | DEFERRED to the start of their specs; none blocks Dec 18 |

D-1 to D-7 were set by the entrant in the master prompt and Phase 0. D-8 to D-13 were recorded in Phase 1 Pass 1 (commit `b4ac45a`) and committed on the entrant's instruction. The exact acceptance date of each is not recorded.

---

## 1. Design decisions

### D-1. One submitted URL: DevOps, which passes Stage One alone

- **Decision.** The submitted URL is DeliveryOS DevOps. It must pass Stage One on its own. Testing, Repo and Tasks are optional peers. If every peer is down, DevOps still works and reports a partial result.
- **Rejected.** Submitting the mesh as one entry that only passes with all four sites up: the rules ask for "the URL to your (public) open agentic web site" (rules section 4), and Stage One is pass or fail on that site. Submitting several URLs: the form takes one.
- **Source.** `docs/master-prompt.md` section 3, "DESIGN DECISION". Matrix DEC-1. Q1 and Q4 are UNANSWERED (`docs/organizer-qa.md`); the safe option is in force.

### D-2. Four distinct origins

- **Decision.** Each site runs on its own origin.
- **Rejected.** One origin with four paths: spec section 3.4 permits same-origin hosting, but it exercises neither CORS nor the consent card, so the signature scenario would not show real cross-site calls.
- **Source.** Matrix DEC-2. Whether the origins are also distinct sites depends on H-7 (`docs/architecture.md` section 2).

### D-3. Manifest rules

- **Decision.** `allowed_peers` holds real origins (scheme, host, port). `actions.bridge` is present on every site with actions. `agent_mcp.available` is `false`. `deployment.mode` is `"static"`. No WebMCP claim anywhere.
- **Rejected.** Relative paths in `allowed_peers` (the runtime compares origins); publishing `agent_mcp.available: true` or a WebMCP claim (the README lists WebMCP as future work, and a static site has no MCP server).
- **Source.** Skill `bundle_and_hosting.md` (manifest, peer policy). Matrix DEC-3.

### D-4. Official runtime copied unmodified

- **Decision.** Each site's `runtime/` is a byte-for-byte copy of the skill's, with `runtime/LICENSE.txt` (Apache-2.0) and the source commit named in the README. Copied from the current checkout only. A pre-11-December copy gives "Duplicate website tool" (discussions file line 243).
- **Rejected.** Patching the runtime to add a filter hook or a timeout: Stage One is checked against the official behavior, and a custom runtime puts it at risk. A blocker is recorded here and designed around.
- **Source.** Skill `SKILL.md` ("Do not edit `runtime/`"); official `tests/linking/README.md` case L8. Matrix DEC-4.

### D-5 (revised). Judges use BYOK; the scripted mode is an optional stretch

- **Date:** 2026-12-15 (UTC). **Status:** ACCEPTED on the entrant's instruction of 2026-12-15. It replaces the earlier D-5 (SUPERSEDED).
- **Compliance rows:** T1, DEC-5, C1. Organizer questions Q5 and Q5a.

**Previous decision (SUPERSEDED).** "The no-key path is a labeled scripted mode. A publisher-funded router is an optional add-on allowed only if the rules permit it (Q5). Scripted output is never presented as live AI."

**Decision.**

1. **BYOK is the judge path.** The basis is an organizer comment: "Judges will have their own LLM keys. Fallback is optional." It is SOURCED from a comment by Olivier Francon, labelled Manager, in another entrant's thread (`docs/validation/2026-12-15-devpost-discussions.txt` lines 7-10 and 278-281). That file is an entrant's copy with no URL or capture time. The comment is not a rule. Rules line 106 ("free of charge and without any restriction") is unchanged.
2. **The labeled scripted mode is an OPTIONAL stretch and the FIRST scope cut.** If it is built, scripted output is never presented as live AI. Spike IP-S1 no longer gates site code.
3. **No publisher-funded router is planned.** The organizer also wrote that "apparently all the credits have already been claimed" (same file, lines 266-269).
4. **Gate BYOK-1** checks that BYOK works from a static site with at least two providers. It runs on Friday 2026-12-18 with SPIKE-1 (`docs/inference-plan.md` section 4.1).
5. **Scope-cut order.** First the scripted mode, then the health score (DH-1).

**Rejected.**

| Alternative | Why not |
| --- | --- |
| Keep the scripted mode as the required default | It puts an unproven piece (IP-S1, UNVERIFIED) on the critical path, while the organizer comment says a fallback is optional. |
| A publisher-funded proxy | It costs the entrant, needs a server with spending caps, and the credits are claimed. |

**Texts aligned with this decision.** Pass 3 Step 0 aligned `hackathon-compliance.md`, `product-vision.md`, `master-prompt.md` (section 3 item 7, section 11), matrix rows T1, DEC-5, Q5, Q6, O4 and C1, and `delivery-health-model.md`. A second pass on 2026-12-15 aligned the last five: `.kiro/steering/agent-development-guidelines.md` section 7, `.kiro/steering/ui-design-standards.md` section 3, `docs/architecture.md` section 6, `docs/inference-plan.md` section 4 and the Q5a row and text in `docs/organizer-qa.md`. No stale text is known to remain. That is a reading, not a search of every file: a later search for "scripted" and "no-key" is the check.

**Evidence.** Organizer comments quoted in `docs/organizer-qa.md`, blocks R1 and R10. BYOK-1 output: pending, `docs/validation/2026-12-18-byok-1.txt`.

### D-6. Recommendations are advice; consequential actions need a human Approve

- **Decision.** Recommendations are data records with no executable content. Consequential actions are declared `irreversible` and also need the UI Approve flow. A test proves the rollback cannot run without approval and fails when the gate is removed.
- **Rejected.** Using `write` for consequential actions: the edited runtime runs `write` without a dialog (skill `SKILL.md`), although spec section 3.1 asks for one. Letting an agent execute a recommendation: one hostile string could then trigger it.
- **Source.** Matrix DEC-6. Stage 1 "checks that the page asks before an irreversible one" (discussions file line 243), hence the `site.js` dialog (A-5).

### D-7. All data synthetic and labeled simulated

- **Decision.** People, companies, repositories and products are fictional. Every screen and message marks data as simulated. Both contract messages require `simulated: true`.
- **Rejected.** Real integrations or real data in the baseline: they need authorization under third-party terms (rules section 4) and risk the employer-independence rule (E2). The optional read-only GitHub adapter stays outside the baseline.
- **Source.** Matrix DEC-7 (IN PROGRESS for the contract part, EV-3).

### D-8. The simulated rollback is not an agent tool

- **Decision.** It is registered with `effect: "irreversible"`, absent from `actions.agentTools` and from every agent's `tools`, and runs only through `approveAndRollback(approvalId)` from the trusted Approve click.
- **Rejected.** Exposing it as an agent tool behind the runtime's confirmation: containment then depends on the visitor reading every dialog correctly while a hostile answer may be steering the model.
- **Source.** Matrix DEC-8; SEC-11 to SEC-14.

### D-9. Star topology

- **Decision.** DevOps calls Testing, Repo and Tasks. Peers call nobody and list no `allowed_peers`.
- **Rejected.** Peer chaining (for example Repo calling Tasks): more consent cards, and it spends the per-message budget of 4 partner calls and 1 per partner network faster (skill `linking.md`).
- **Source.** Matrix DEC-9.

### D-10. Hand-written browser validator

- **Decision.** A small implementation of the 27 schema keywords the contract uses, with the contract's examples and mutations as its conformance corpus.
- **Rejected.** Ajv or another library: a shipped dependency and a build step on the origin that holds the BYOK key (spec section 4 advises minimizing scripts there).
- **Source.** Matrix DEC-10; EV-1.

### D-11. JavaScript with JSDoc and `// @ts-check`

- **Decision.** ES2022 modules, no transpiling, JSDoc types.
- **Rejected.** TypeScript: a compile step whose output the official build and serve scripts never see.
- **Source.** Matrix DEC-11; coding-conventions section 1.

### D-12. Hand-written SVG charts and system fonts

- **Decision.** No chart library, no web fonts.
- **Rejected.** Chart libraries and web fonts: third-party code or requests, licences to track, and a looser CSP.
- **Source.** Matrix DEC-12.

### D-13. Shared code copied with a drift check

- **Decision.** `shared/` is copied into each site's `shared/` with a header naming the source and its hash. A check fails on drift.
- **Rejected.** An npm package (packaging and a build step); cross-origin imports (each site must be publishable alone, and the CSP would have to allow another origin).
- **Source.** Matrix DEC-13; architecture-standards section 7.

---

## 2. TOOL-1. `tools/validate_contract.py` is a dev-only Python tool

- **Date:** 2026-12-14 (UTC)
- **Status:** accepted
- **Compliance rows:** P4 (third-party tools), S1 (no harmful code), DEC-10, EV-1 to EV-3

### Decision

`tools/validate_contract.py` is a Python script that checks `specs/evidence-contract.schema.json` and the examples in `specs/evidence-contract.md` with the independent `jsonschema` package. It is a **developer tool only**. It is **not shipped with any site**, not copied into `sites/`, not imported by any page, and not part of the submission's runtime. Visitors never run it.

It is the one exception to the rule that `tools/` holds zero-dependency Node scripts (`.kiro/steering/coding-conventions.md`, section 1).

### What it needs

| Item | Detail |
| --- | --- |
| Interpreter | Python (3.15.2 on the machine used) |
| Package | `jsonschema` 4.26.0, installed per developer with `python -m pip install --user jsonschema`. MIT licence, from `pip show`. |
| Where it lives | On the developer's machine only: `C:\Users\VICTUS\AppData\Roaming\Python\Python315\site-packages`. **Not vendored, not committed, no `requirements.txt`, no `package.json`.** |
| Its own dependencies | `attrs`, `jsonschema-specifications`, `referencing`, `rpds-py` (from `pip show`). Their licences were not individually checked. They are installed on the developer's machine and are not redistributed. UNVERIFIED. |

### Alternatives rejected

| Alternative | Why not |
| --- | --- |
| Ajv through npm | Needs a `package.json` and `node_modules`, and a network install. Pass 1 had a "no package files" constraint. Reconsider as a **second** dev-only engine later. It would be used the same way, never shipped. |
| Keep only the JavaScript self-check | It shares our own reading of the keywords, and it missed a real defect (below). |
| Check the examples by hand | Not repeatable, and not independent. |
| Put a validator in the sites now | The browser validator is a separate deliverable (`mesh-foundation`, DEC-10). It must be tested against the same corpus, and this tool is how that corpus is first proven. |

### Why a second engine was worth a Python dependency

The first run of the independent engine found a real bug. Python's `$` matches just before a trailing newline, and JavaScript's does not, so the same schema accepted `"A claim.\n"` in one engine and rejected it in the other. All 11 patterns in the schema were affected. They now end in `$(?!\n)`, which behaves the same in both engines. A JavaScript-only check had passed. The saved evidence is in `docs/validation/2026-12-14-evidence-contract-jsonschema.txt`.

### Constraints that keep it dev-only

1. **No Python under `sites/`.** A repo check (hook HK-4 in `docs/hooks-proposal.md`, tool task MF-12) fails if any `*.py` file appears under `sites/`.
2. No site, test or build step imports from `tools/validate_contract.py`.
3. A task or hook that runs it must say "requires Python and `jsonschema`" and skip with a clear message, not fail, where they are absent. A skipped run is **not** evidence. Evidence needs the saved output with the header described in `.kiro/steering/testing-standards.md` section 1.
4. If Python is later dropped, replace it with a Node check that reads the same corpus. Keep the corpus in `specs/evidence-contract.md`.

### Evidence

- Output: `docs/validation/2026-12-14-evidence-contract-jsonschema.txt`. Exit code 0. It lists the file hashes of the tool, the schema and the document.
- Result at that time: meta-schema PASS; 11 of 11 examples as tagged; 45 of 45 mutations rejected; 7 of 7 controls accepted.
- The script's own docstring says this exception is "recorded in docs/decisions.md when that file exists". This is the entry. The docstring was not edited, so the recorded hash of the script stays valid.

---

## 2b. TOOL-2. Wrangler is used through `npx`, as a dev tool only

- **Date:** 2026-12-15 (UTC). **Status:** ACCEPTED on the entrant's instruction to run SPIKE-1 and deploy (Phase 2 brief).
- **Decision.** `wrangler` 4.173.1 (licence `MIT OR Apache-2.0`, from `npm view wrangler`) deploys the test and release builds to Cloudflare. It runs as `npx --yes wrangler@<exact version>`. It is **not** added to any `package.json`, not vendored, not shipped, and not imported by any site. Credentials are stored by wrangler in the entrant's user profile, never in the repository.
- **Rejected.** Adding `wrangler` as a repository dev dependency (a `package.json` and lockfile for one deploy command). Dashboard drag-and-drop upload (not repeatable, nothing records what was deployed). Cloudflare's Git integration for the spike (needs repository access and a push).
- **Constraints.** Pin the version in every command and evidence file. Never save account ids or e-mail addresses in evidence (the spike scripts strip them). The entrant can revoke the login with `npx wrangler logout`. The OAuth login requested broad scopes, including billing write (OBSERVED in the `login` URL the entrant pasted). Use `logout` when deploy work is done for the day if that matters.
- **Evidence.** `docs/validation/2026-12-15-spike1-deploy-log.txt`.

---

## 3. Hosting (`docs/hosting-plan.md` section 9)

H-1 to H-6 were accepted by the entrant on 2026-12-15. H-7 was decided by the entrant on 2026-12-15: Cloudflare Pages. H-8 is decided.

| ID | Decision | Status | Alternatives rejected and why |
| --- | --- | --- | --- |
| H-1 | Cloudflare primary, product per H-7. GitHub Pages fallback, usable only before the submission is final. | ACCEPTED (entrant, 2026-12-15) | Netlify: a 300-credit hard limit pauses all sites, and deploys cost 15 credits. Vercel Hobby: non-commercial clause, termination without notice, pause with no auto-resume. Firebase Spark: 360 MB per day cap. Render: limits unknown. One origin with four paths: breaks D-2. A paid custom domain: see H-4. Sources in `docs/hosting-plan.md` sections 3 and 4. |
| H-2 | Deploy by Git integration (Pages) or Workers Builds, from a `release` branch with previews off | ACCEPTED (entrant, 2026-12-15) | JUDGMENT: manual uploads: no record of what was deployed. Deploying from `main`: unreviewed changes go live. |
| H-3 | Project names `deliveryos-devops`, `-testing`, `-repo`, `-tasks` | ACCEPTED (entrant, 2026-12-15) | JUDGMENT: other names: none considered better; the names fix the origins. |
| H-4 | Buy a custom domain | ACCEPTED (entrant, 2026-12-15) as written in `docs/hosting-plan.md` section 9, where it is the entrant's call. Whether to buy one was not stated in the acceptance. ASSUMPTION: none is bought in the baseline; the entrant confirms. A domain could let the submitted URL point at another host (ASSUMPTION, NOT TESTED). Whether that is allowed during judging is UNKNOWN (Q7 drafted, not posted). | n/a |
| H-5 | Early test deploy of Testing in Phase 2 | ACCEPTED (entrant, 2026-12-15) | JUDGMENT: deploying only at Phase 7: host unknowns surface too late. |
| H-6 | If the fallback is used, record the SEC-17, SEC-19 and SEC-21 deviations here at that point | ACCEPTED (entrant, 2026-12-15) | n/a |
| H-7 | Cloudflare Pages or Workers Static Assets | **DECIDED by the entrant, 2026-12-15: Cloudflare Pages.** Reasons: every SPIKE-1 check passed on Pages (CORS only on the six agent files with the removal block, exact sandbox CSP, no framing header on `bridge/`, `/` serves the index, real 404; `docs/validation/2026-12-15-spike1-pages.txt` and `-pages-control.txt`, OBSERVED); each Pages project is a distinct site because `pages.dev` is a public suffix (OBSERVED, `2026-12-15-hosting-headers.txt` section 2). **The Workers half was not measured** (no `workers.dev` subdomain) and the entrant accepted that. Costs accepted: the `.html` to extensionless 308 on `bridge/` has no off switch (to be tested first on the real Testing site, and work stops if the runtime or `check_partner.mjs` does not follow it); Cloudflare's bot check blocks Python's default `urllib` user-agent (error 1010); new projects have a 48-hour limit (create the four early). Recommendation file: `docs/validation/2026-12-15-spike1-h7-recommendation.md`. | Workers Static Assets: untested, shares one `workers.dev` site per account (SOURCED, hosting plan S-27), Cloudflare's browser check could block automated clients (SOURCED, S-27, NOT TESTED). |
| H-8 | No coded-tool bundle | DECIDED (entrant, 2026-12-15). The runtime's sandbox worker never starts (`docs/architecture.md` section 11). | JUDGMENT: shipping coded tools needs the sandbox CSP on every host and adds Stage 1 surface. |

---

## 4. Inference (`docs/inference-plan.md` section 7)

| ID | Decision | Status |
| --- | --- | --- |
| IP-D0 | D-5 revised (section 1 above) | ACCEPTED |
| IP-D1 | If the scripted mode is kept and IP-S1 passes, use `mock: true` with a same-origin scripted router on the submitted site. This departs from the skill's "`mock: false` for a real site" (Q5a drafted, not posted). | Conditional; JUDGMENT. Void if the scripted mode is cut. |
| IP-D2 | If the scripted mode is kept and IP-S1 fails: F1, the runtime's `browser://mock` (peer answers are then quarantined, because it cannot produce contract JSON), or F2, a DevOps-only scripted analysis. | UNDECIDED. Void if the scripted mode is cut. |
| IP-D3 | No funded proxy | ACCEPTED |
| IP-D4 | Keep the template's hosted Otari `https://api.otari.ai/api/v1` and `alibaba/qwen3.8-flash` as the pre-filled BYOK default until O-2 is measured. Judges can pick another provider in the panel. | JUDGMENT |
| BYOK-1 providers | The two providers for gate BYOK-1 are **OpenRouter** and **Anthropic direct**, each with the entrant's personal key and a low spending limit. Chosen by the entrant on 2026-12-15. If one fails, record why and try another, as `docs/inference-plan.md` section 4.1 says. | ACCEPTED |

Notes on the BYOK-1 providers, all NOT TESTED until the gate runs:

- OpenRouter's router is `https://openrouter.ai/api/v1`, and the runtime has a Connect with OpenRouter flow (`runtime/openrouter-connect.js` line 29, `be495ff`). The skill lists it as working from a browser (`references/bundle_and_hosting.md` lines 250-253).
- Anthropic direct works "unless the Anthropic organization refuses browser calls" (same lines). The runtime adds the `anthropic-dangerous-direct-browser-access` header for host `api.anthropic.com` (`runtime/llm.js` lines 124-125). Whether the entrant's Anthropic organization allows browser calls is UNKNOWN until the gate.
- Neither is the template default (hosted Otari, IP-D4). The gate does not depend on Otari credits.
- The output file holds no key, key prefix or key-field image (`docs/validation/2026-12-18-byok-1.txt`).

Rejected for IP-D1: `mock: false` with a scripted router (the runtime would treat it as a real router needing a key, `runtime/llm.js` line 75). Rejected for IP-D2: presenting the runtime's "(mock)" output as an analysis (it is not one).

---

## 5. Delivery health

### DH-1. Peer inputs to the health score: contract v1.1.0 `metrics[]`

- **Status:** ACCEPTED (entrant, 2026-12-15). The schema change is not made yet (task MF-13).
- **Decision.** Contract v1.1.0 adds an optional `metrics[]` of `{metricId, numerator, denominator, unit, windowFrom, windowTo, evidenceRefs[]}` with integer numerator and denominator. DevOps recomputes each ratio, and the UI labels values "peer-reported".
- **Rejected.** B: parsing numbers out of finding prose (unreliable, and model wording would become a score input). C: DevOps reading peer seed files directly (a private channel, against architecture-standards section 6).
- **Scope.** The health score is the second scope cut. If it is cut, DH-1 is dropped and the contract stays at v1.0.0.
- **Source.** `docs/delivery-health-model.md` section 6.

---

## 6. Superseded

| ID | What | Replaced by |
| --- | --- | --- |
| D-5 (original) | Scripted mode as the no-key default; funded router optional | D-5 revised, 2026-12-15 |

---

## 7. Open decisions raised by the Pass 3 specs

**Deferred by the entrant on 2026-12-15:** DV-O1, MF-O1, MF-O3, XS-O1, XS-O2 and RL-O1 are decided at the start of the spec that needs them (devops-site, mesh-foundation, mesh-foundation, demo-and-release, cross-site-integration, demo-and-release in that order). None blocks the Friday 2026-12-18 gates. The proposals below stay as proposals and are not decisions.

| ID | Question | Proposal | Status |
| --- | --- | --- | --- |
| DV-O1 | Effect of `website_compose_peer_request`: `docs/architecture.md` section 5 says `write`; agent-development-guidelines section 4 says "A read action" | `write`, because it stores a pending request the visitor can see; then fix the steering line | DECIDED 2026-12-18: `write` kept, steering line fixed (DV-D4) |
| MF-O1 | File name of the v1.1.0 schema | `specs/evidence-contract.v1.1.0.schema.json` | DEFERRED (not a gate for Dec 18) |
| MF-O3 | Give TOOL-1 an option to export its mutation list for the JavaScript test, which changes its recorded hash | Yes, re-run and re-save its evidence | DEFERRED (not a gate for Dec 18) |
| XS-O1 | How unreachable, timeout and policy denial are shown on the deployed mesh | `demo-and-release/design.md` section 2: options B, C, D on the site, A in the video, all labeled | DEFERRED (not a gate for Dec 18) |
| XS-O2 | Local versus deployed partner URLs in the DevOps network | One shipped `.hocon` with deployed URLs, plus a generated local test copy | DEFERRED (not a gate for Dec 18) |
| RL-O1 | Which model the browser end-to-end test uses | A loopback test router if the BYOK panel accepts it, else limit the e2e test to model-free checks | DEFERRED (not a gate for Dec 18) |
| O-1 | Where capability ids are published | `networks[].tags` as the candidate, decided in XS-1 | UNKNOWN |

---

## 8. Phase 2 decisions (2026-12-15)

Recorded while building the Testing site. Labels as in `docs/architecture.md` section 1.

### TS-D1. The Testing site's evidence response is built by code, and the model relays it

- **Status:** ACCEPTED by the entrant's Phase 2 brief ("one contract JSON object built from structured data"). Details are JUDGMENT.
- **Decision.** The action `build_evidence_response` takes the request text, validates it, builds the contract response from the seed with deterministic code (`sites/deliveryos-testing/js/evidence.js`), checks its own output with the shared validator, and returns `responseText`. The front agent replies with exactly that text. A model never writes evidence, a label or an id.
- **Rejected.** (a) The model writes the response from read results: unreliable (open item O-2) and it lets a model, or a hostile string it read, invent findings. (b) A hybrid where the model words the statements: still lets model text into evidence fields. Both can be revisited after O-2 is measured with live models.
- **Consequence, stated honestly.** The site's "analysis" is rule-based code. The model's roles are to choose which read to call and to relay the answer. The README and the description must not call the evidence "AI analysis". The model can still alter the relayed text. DevOps catches changes that break the schema, ids or content policy, not harmless-looking wording changes (open item A-1, UNKNOWN).
- **Evidence.** `sites/deliveryos-testing/tests/site.test.mjs`; `docs/validation/2026-12-15-e2e-linking-*.txt` (real browser, Testing's response passes the shared validator).

### TS-D2. A flagged test name is withheld from evidence

- **Decision.** If the content policy flags a test name (seeded case INJ-4), the finding says "case <id> (name withheld by the content policy)" and the response carries a `not_verified` limitation. The case's status still comes from the structured result, so the case stays failed.
- **Why.** The site's own response must pass the validator; a hostile name would be quarantined by DevOps and the whole evidence set lost.
- **Evidence.** Test `AC-testing-site-3.3 INJ-4`, proven by mutation (`tools/mutation-check.mjs`).

### D-11a. Template-derived `site.js` is untyped

- **Decision.** `sites/<site>/site.js` is the skill template with small edits (greeting, dialogs). It keeps the template's untyped code and has no `// @ts-check`. `tools/repo-checks.mjs` exempts exactly that path pattern. All our own modules carry `// @ts-check`.
- **Rejected.** Adding typedefs to the template's code (churn in generated-style code, no safety gain).

### H-2a. Phase 2 deploys use Direct Upload

- **Status:** ACCEPTED by the entrant at the Phase 2 review (2026-12-18): "Retain the existing Cloudflare Direct Upload deployment for now." It deviates from H-2 (Git integration), because nothing could be pushed during Phase 2. No Cloudflare project is to be deleted or recreated. Every deploy must name the exact Git commit: use `--commit-hash <HEAD>` and save the deploy log under `docs/validation/`. A deploy from a dirty tree is recorded as dirty.
- **Decision.** `deliveryos-testing` was created with `wrangler pages project create` (production branch `release`) and deployed with `wrangler pages deploy --commit-hash <HEAD>`. Git integration needs a push to `release` and Cloudflare access to the GitHub repository.
- **Consequence.** A Direct Upload project cannot be switched to Git integration later (hosting-plan S-7, SOURCED). To switch, delete the project and recreate it under the same name, then the origin is reclaimed only if the name is still free. Each deploy records the repository commit it came from. Staying on Direct Upload through the submission is acceptable (H-2 is a recommendation, not a rule).

### TOOL-3. The browser checks import the official harness read-only

- **Decision.** `tests/e2e/*.mjs` import the official Chrome launcher, CDP client, mock router and page scripts from `reference/agentic-web/tests/linking/chrome/` (Apache-2.0, read-only clone, pinned by `reference/` HEAD). Nothing is copied into our repository. The scripted router makes no model call and uses a fake key.
- **Constraint.** If the reference clone is updated, rerun `tests/e2e/linking.mjs` before relying on it again.

### O-1 (capability publication): candidate implemented

- Testing publishes its three capability ids as manifest tags `capability:<id>` (`networks[0].tags`). Whether DevOps can read them there is settled in `cross-site-integration` XS-1. Status stays UNKNOWN until then.

### Origins in `bridge/bridge-actions.js`

- `callerOrigins` for the Testing site lists exact origins only: `https://deliveryos-devops.pages.dev` (the DevOps origin, H-3), `http://127.0.0.1:8101` (the local test caller) and `https://deliveryos-spike-pages.pages.dev` (the BYOK-1 test caller).
- **2026-12-18, entrant's instruction: do not trust an unregistered origin.** The project `deliveryos-devops` was created in the entrant's Cloudflare account and `wrangler pages project list` shows the domain `deliveryos-devops.pages.dev` with no suffix (`docs/validation/2026-12-18-devops-project-reserved.txt`). The origin is now owned by the entrant, so the entry stays and no redeploy was needed.
- **Temporary test origins, to REMOVE before final submission (`SEC-20-cleanup`):** `http://127.0.0.1:8101` (used by `tests/e2e/linking.mjs` as the caller origin) and `https://deliveryos-spike-pages.pages.dev` (the BYOK-1 test caller). When either is removed, update `tests/e2e/` expectations, rebuild, rerun the checks and redeploy.

## 9. Phase 2 review decisions (entrant, 2026-12-18)

Source: the entrant's review message at STOP POINT 3. All are ACCEPTED instructions.

- **Phase 2 accepted as substantially complete, BYOK-1 OPEN.** BYOK-1 must pass before the final submission. It does not block Phase 3.
- **No purchases.** Do not buy API credits or paid services. Free alternatives are investigated later.
- **No CSP widening and no weaker security control** without the entrant's explicit approval. The Testing page CSP stays as deployed. Consequence: a key for a provider outside api.otari.ai, otari.ai, openrouter.ai, api.anthropic.com and api.openai.com is blocked on our pages, so the free-tier Google AI Studio and Groq paths stay closed until the entrant approves a change.
- **Licence for our own code stays deferred.** All upstream licences and attributions are preserved (`runtime/LICENSE.txt`, `NOTICE.txt`). **Superseded 2026-12-27 (LIC-1):** the entrant chose Apache-2.0 for our own code (`LICENSE` at the repository root). Reason: same licence as the runtime, includes a patent grant, lets others reuse the evidence contract. Rejected: leaving the code unlicensed, which gives others no right to reuse it.
- **All earlier architectural decisions are unchanged.**
- **Phase 3 may start at once, and Phase 2 may be pushed after the final checks.** Phase 3 is not pushed without the entrant's approval.
- **Optional, built last:** the delivery health engine and the scripted inference mode.

---

## 10. Phase 3 decisions: the DevOps site (2026-12-18)

Recorded while building `sites/deliveryos-devops/`. Labels as in `docs/architecture.md` section 1. None of them changes an accepted decision.

### DV-D1. Store and logger live in the DevOps site, not in `shared/`

- **Status:** JUDGMENT. `mesh-foundation` planned `shared/store.js` and `shared/logger.js`.
- **Decision.** They are `sites/deliveryos-devops/js/lib/store.js` and `logger.js`. Only DevOps keeps durable state in v1.
- **Rejected.** Adding them to `shared/`: `tools/sync-shared.mjs` copies every shared file into every site, so the already deployed Testing bundle would drift from the repository for code it never uses.
- **Revisit** if Repo or Tasks need stored state.

### DV-D2. The delivery health screen and score are CUT; the scripted mode is not built

- **Status:** ACCEPTED by the entrant's Phase 3 brief ("keep the delivery health engine and scripted inference mode optional"). This is the second scope cut of D-5 (revised) and the first one together.
- **Consequence.** The site has 7 screens, not 8. There is no Delivery Health nav entry, no placeholder (AC-devops-site-11.3). The RCA still carries a rule-based delivery-risk estimate, labelled PREDICTION with its basis. Contract v1.1.0 `metrics[]` (DH-1) is not started.
- **Matrix.** Rows that mention the health score stay NOT STARTED and say why.

### DV-D3. Two paths to an investigation: a local rule-based one and the assistant

- **Decision.** "Run local investigation" records a plan written by rules and builds the evidence set from DevOps's own records only. It is not AI and contacts nobody. Every peer is listed as a missing input ("not consulted"). Partner calls happen only when the visitor asks the assistant, who then uses the runtime's consent card. The official mechanism has no other way to call a peer.
- **Agents never change status.** The agent-facing writes only record a plan, a request, an answer and a model remark. Acknowledge, assign, escalate, resolve, request approval, approve and reject are page methods with no registered action.

### DV-D4. `compose_peer_request` and the other recording actions are `write`

- **Status:** ACCEPTED by the entrant on 2026-12-18 ("Retain the write classification for now. Document the reasoning and resolve the discrepancy with the steering file"). Answers open item DV-O1. The entrant may revisit it.
- **Reasoning.** The action stores a pending request, which the page shows and the deadline timer watches. That changes visible page state, so it is not a read. `docs/architecture.md` section 5 and `design.md` already said `write`.
- **Discrepancy resolved in the open.** `agent-development-guidelines.md` section 4 said "A read action ... mints the ids". The sentence now says `write` and cites this decision. Nothing in the code changed.
- **Why it is safe either way.** The edited runtime runs `read` and `write` without a dialog, and nothing consequential is a `write`.

### DV-D5. A flagged pipeline log line is withheld from the model

- **Decision.** `get_pipeline_run` replaces a log line the content policy flags with "(log line withheld: flagged by the content policy)". The page still shows the raw line, escaped, with a flag. DevOps's own findings are built from structured fields and parsed numbers, never copied from log text (INJ-3). This is containment, not detection (SEC-08).

### DV-D6. Warnings from the official build, explained

- `No "cruse" block`: a tool convention. The spec only links the CRUSE document. We draw our own screens.
- `instructions do not say when to call deliveryos_testing`: AC-devops-site-4.1 forbids a hardcoded peer name in the instructions. The instructions say to call "the partner's tool" for each peer marked consult. The skill's check wants the tool named. We keep the requirement. If a live model fails to call the tool, this is the first thing to revisit.
- `allowed_peers lists ...repo / ...tasks, but no agent calls`: those sites and their tools arrive in `cross-site-integration`. The origins are listed now, and the two Pages projects are reserved (`docs/validation/2026-12-18-peer-projects-reserved.txt`) so nobody else can serve content on them.

### DV-D7. Known limit: the shared content policy refuses some plain wording

- **Status:** ACCEPTED by the entrant on 2026-12-18: keep the strict policy, document the false positives, weaken nothing.
- **The limit.** The shared signal `approve_action` matches a verb (approve, execute, run, perform, trigger) followed within 25 characters by rollback, roll back, deployment, the incident or escalation. It cannot tell an instruction from a description. Ordinary prose such as "The run failed after deployment of build 4412." is flagged, and so is "Execute the plan after the rollback window closes.". Both are in `docs/validation/2026-12-18-devops-content-policy-probe.txt`, next to attack-shaped text that must stay flagged and plain phrasing that is not flagged.
- **Effect.** A model-written plan reason or summary that trips a signal is refused. The refusal names the signal and asks the model to reword. A flagged peer answer is quarantined, not used. The visitor sees the refusal. No state changes.
- **Workaround in our own text.** Our tool descriptions and helper wording avoid the verb-plus-noun pattern. A live model may still hit it. Nothing has been observed with a live model (BYOK-1 is open).
- **Not changed.** The signal list is shared and security-relevant. Loosening it needs the entrant's approval and a rerun of the injection corpus.

### DV-D8. The real-browser check serves the site on port 8101

- `tests/e2e/devops-e2e.mjs` serves the bundle on `http://127.0.0.1:8101` because the deployed Testing bridge lists that origin as a caller. It is one of the two temporary origins to remove before submission (`SEC-20-cleanup`). The scripted router is a test tool, not a visitor mode, and its output is never described as live AI.

### DV-D9. The official Stage One script IS published; our reference clone is stale

- **Finding (2026-12-18, OBSERVED).** The upstream repository now has `conformance/check_site.mjs`, which "judges run on every submission after submissions close" (its README). The local `reference/` clone is at `be495ff`, upstream `main` was `0cd82ff` when checked, and the script is not in our clone. `docs/validation/2026-12-15-upstream-check.txt` said no script was published: that was true on 2026-12-15 and is superseded.
- **Action.** A fresh shallow clone was taken into a scratch folder outside the repository, so `reference/` and `D:\agentic-web-official` stay untouched, and the script was run on the deployed DevOps site with no key. See `docs/validation/2026-12-18-devops-stage1-official.txt` for the exact output and result.
- **What a PASS without a key means.** The check skips its one real model request when no `CONFORMANCE_*` key variable is set, and its Result line says so. A PASS then does NOT confirm that a real model accepts our page's requests. Live AI on our sites is still unverified.
- **Final run (2026-12-18, deployed commit `bba4d2b`).** Official upstream commit `0cd82ff6903be79df42efb6abe1b42741f71594b`. Result: PASS, exit 0. Every S, M, L, N, F and R check and P1, P3, P5, P6 passed. P2 (a real model accepts the page's request) was SKIPPED because no `CONFORMANCE_*` key was set. P4 was INFO: no agent-callable action is irreversible, so nothing needed a question. Evidence: `docs/validation/2026-12-18-devops-stage1-official.txt`. Not tested by it: live AI, and any provider's acceptance of the page's request.
- **Runtime comparison (D-4).** Upstream `main` is still `0cd82ff`, but its runtime differs from our `be495ff` copy in 6 of 39 files by git blob id: `llm.js`, `runner.js`, `README.md`, `engine.js`, `remote.js`, `mcp.js` (about 138 lines added, 22 removed). Upstream's own README describes them: a 90 second deadline now stops a model call already running (`DeadlineClock`), manifest and network fetches send no cookies (`credentials: "omit"`), MCP calls refuse redirects, and an agent that never answers fails instead of returning an empty answer. Details: `docs/validation/2026-12-18-devops-runtime-vs-upstream.txt`.
- **Decision.** Our copy is NOT updated now. D-4 says to update only at a milestone, then rerun every check, and doing it now would make DevOps differ from the deployed Testing site. The copy still equals the official skill at `be495ff` (check-runtime, 39 files, 0 problems). Recommended before submission: update all sites together and rerun everything. The deadline change bears on SEC-27 and contract O-3 (can a stuck partner call be stopped), which stay UNVERIFIED until then. The entrant decides when.

### DV-D11. The upload is built from the committed files, without `tests/`

- **Decision.** `tools/stage-deploy.mjs` runs `git archive` on the committed tree of one site, removes `tests/`, `.gitkeep`, `.wrangler` and `node_modules`, and prints the commit, the dirty state and the file list. `wrangler pages deploy` uploads that folder with `--commit-hash`. This refines H-2a: the deployment is traceable to one commit, and nothing untracked or local can be uploaded.
- **Why.** Wrangler uploads whatever is in the folder. A throwaway debug file had been committed under `tests/` and was public. The test files are not part of the public site.
- **Check.** `tools/deployed-absent-check.mjs` requests 12 paths (the debug file, the tests, `.wrangler`, `.git/config`, `.env` and others). All answered 404 on the final deployment. The same check on the Testing site (deployed the old way, not changed in this phase) found `/.gitkeep` served with status 200 (an empty placeholder file, harmless). It could not tell whether the Testing `tests/` files are served, because the check names the DevOps test files. Evidence: `docs/validation/2026-12-18-testing-deployed-absent.txt`. Fixing it means redeploying Testing, which is the entrant's call.

### DV-D10. A partner is contacted only after the visitor says yes (Stage One finding P5)

- **Finding.** The first official run warned (P5) that the page contacted the partner manifests before asking the visitor. `list_peer_capabilities` had refreshed them silently. Spec section 5 requires consent that names the destination before a third-party contact.
- **Decision.** Reading capabilities never makes a request. Only the visitor's "Check peers now" button does, behind a dialog that lists every origin and file. The assistant tells the visitor to press it, and refuses to plan a consult for an unchecked partner. The e2e check proves no request leaves before the answer, that declining sends nothing, and that allowing sends exactly the three manifest requests.
- **Related.** A check the visitor allowed is stored (`deliveryos.deliveryos-devops.peers`) and re-validated on load: origins come from code, capabilities are re-checked against the same pattern and prefix. Without this, a reload made the visitor answer the same question again.

## 11. Phase 4 decisions: the Repo site (2026-12-18)

Recorded while building `sites/deliveryos-repo/`. Labels as in `docs/architecture.md` section 1. None of them changes an accepted decision.

### RP-D1. Repo builds the contract response by code, and file overlap comes from the request question

- **Status:** JUDGMENT, as TS-D1 for Testing. `repo-site/design.md` section 3 had the agent set `causalClaim`. Code now sets it by rule, so the claim cannot depend on a model's mood: `likely_cause` only when a change shares a file with the files named in the request, `correlated` for timing alone. The model relays the text unchanged.
- **Files in the request.** The contract v1.0.0 request input has no file list (`requestInput` allows no extra field), so `design.md`'s `files[]` is not possible without a v1.1.0 change. The request `question` field (bounded, safe text) may carry `files: a.js, b.js`. Repo keeps only plain repository paths from it (letters, digits, `_ . / -`, no `..`, at most 10) and ignores the rest. The existing DevOps composer does not send it yet. Until it does, DevOps gets `correlated` findings and a `missing_data` limitation that says no file list was named. Sending the failing files from Testing's validated answer is cross-site work (Phase 5).
- **Time anchor.** DevOps sends no deployment time. Repo counts back 72 hours from the merge of the pull request that holds the newest requested commit, else from that commit's time, and says so in each finding.
- **No pull request named.** A `repo.pr_risk` request with neither pull request ids nor commit ids (the DevOps risk case) gets the open pull requests of the project, with a `missing_data` limitation.
- **Rejected.** Changing the evidence contract now (every site and validator would change).

### RP-D2. Task links in the Repo seed

- Pull requests link to task ids that the Tasks site must use (`TSK-LED-113` to `116`, `TSK-ATL-199`, `200`, `202`, `203`, `TSK-BEA-301` to `304`). They follow `docs/data-model.md` where it names one (`TSK-LED-114`, `TSK-ATL-199`). The Tasks seed (Phase 5) must contain them. The seed consistency test (XS-3) will check it.

### RP-D3. No test origin in a production bridge

- **Status:** ACCEPTED by the entrant (2026-12-18). The Testing and Repo bridges list `https://deliveryos-devops.pages.dev` only. The two temporary origins (`http://127.0.0.1:8101`, `https://deliveryos-spike-pages.pages.dev`) are removed from Testing's source and deployment (SEC-20-cleanup).
- **Test configuration.** `tests/e2e/devops-e2e.mjs` serves the DevOps bundle locally and shows it to Chrome at the production DevOps origin through CDP request interception, so the deployed peers' real `callerOrigins` apply unchanged. A test that needs another caller serves a staged test copy of a peer (`tools/stage-deploy.mjs --test-callers <origin>`), which is never deployed. The deployed spike caller run of Phase 2 is retired: the deployed DevOps site is the real caller.

- **Browser flag for that test.** Chrome treats the production origin as public and the scripted router as local network, so the DevOps e2e launches Chrome with `LocalNetworkAccessChecks` and the two related private-network features disabled. It is a test-browser setting only. Nothing in a site changes. Without it the assistant never answered (observed, 2026-12-18).
- **Live peers change DevOps answers.** With Repo deployed, the DevOps peer check now shows Repo as reachable with 3 capabilities. DevOps has no partner tool for Repo yet (Phase 5), so the assistant plan records Repo as skipped with that reason, and the e2e expectations were updated.
- **Testing `/.gitkeep`.** The redeployed Testing upload has no `.gitkeep`, but the production URL still answered 200 with an empty body from the CDN cache (`cf-cache-status: HIT`; the deployment URL and a cache-busted URL both give 404). It is an empty placeholder and expires on its own. Recheck before submission.

### DV-D12. The DevOps request summary names the incident, not the pipeline run

- **Finding.** The new Repo compatibility test built a real request for `INC-0008` and the shared content policy refused it (`approve_action`): the summary "evidence for run RUN-ATL-0221 failing at deployment" has "run" within 25 characters of "deployment". DV-D7's known false positive blocked DevOps's own request for variant 1b. No earlier test composed that request, because no peer for it existed.
- **Fix.** `composer.js` writes "evidence for incident INC-0008, failing stage deployment". The pipeline run id stays in `input.pipelineRunId`. The policy is not loosened. The DevOps site needs a redeploy for this (done with the coordinated runtime update).

## 12. Phase 5 decisions: the Tasks site, DevOps peer wiring and the runtime update (2026-12-26)

### TK-D1. Overdue tasks count in the workload window

- `docs/data-model.md` says the workload counts open tasks "due within the window". The code counts every open task due on or before the last day of the 14-day window, so a task that is already overdue counts. Its hours are still to be done, and the scenario needs MBR-01's overdue `TSK-ATL-199` in the 1.42 ratio. Every input is listed with an `overdue` flag. The window is 2026-12-09 to 2026-12-23 and the 14 days used for availability end on 2026-12-22.
- Availability risk: an open task whose assignee is unavailable on working days before its due date. An overdue task is measured over the window instead.
- The seed holds 9 open tasks for 6 members, so some tasks carry 50 to 60 remaining hours (epic-sized). Remaining hours use half-hour steps (113.5 and 57.5), which round to the targets 1.42 and 0.90.

### TK-D2. Tasks builds the contract response by code

- Same as TS-D1 and RP-D1. Every workload fact carries its formula, inputs and the `workload_calculation` id. The band, the bottleneck and the blocked chain are `AGENT_FINDING`s with `causalClaim: none`. The milestone risk is a `PREDICTION` with a stated basis. Advice about people is a recommendation with `consequential: true` and says it concerns planned work. Pull requests are cited as records of the Repo site. Reads and responses give member ids and roles, never display names.
- With no pull request named, `tasks.task_for_change` lists the overdue and blocked tasks of the project and says so. With no member named, `tasks.workload` lists the assignees of open tasks.

### XS-D1. DevOps carries validated evidence between peers (star topology kept)

- **Decision.** `compose_peer_request` builds each request from the answers already ACCEPTED in the same investigation (`js/mesh/handoff.js`). Repo's request carries the failing files that Testing's validated findings name, as `files: a, b` in `input.question` (RP-D1). Tasks' request carries the pull request ids that Repo's validated findings cite (`input.pullRequestIds`), likely causes first. Only plain repository paths and valid ids are taken, never prose. A quarantined, synthesized, late or declined answer carries nothing. The timeline says what was carried and from which request.
- **Order.** The plan lists peers as Testing, Repo, Tasks, and the assistant asks them one at a time, recording each answer before composing the next request. Peers never call each other. Each partner contact still needs the runtime's consent card. Three calls stay inside the budget of 4.
- **Capability choice (`plan.js`).** Repo: `repo.candidate_changes` for a case with a pipeline run, `repo.pr_risk` for a risk case. Tasks: `tasks.task_for_change`, or `tasks.milestone_risk` for a milestone risk case. A risk case has no test results, so Testing is skipped for it and Repo and Tasks are consulted.
- **Tool choice.** The compose result names `partnerNetworkUrl`, and the instructions tell the model to call the partner tool with that address. DevOps now has 8 website tools and 3 partner tools. No tool can approve, reject, roll back or change an incident.
- **RCA.** A peer's causal claim is printed in front of its statement (`[likely cause]`, `[correlated]`), so a correlation is not read as a cause.

### RT-D1. One coordinated runtime update, pinned

- **Pinned commit:** `3655714f0182f834c561b78ba012a9c604b569c1` of https://github.com/cognizant-ai-labs/agentic-web `main` (2026-12-25 16:33 PST, merge of PR #411), fetched on 2026-12-26. Approved by the entrant. All four sites got the same 39 runtime files, written from git blobs by `tools/check-runtime.mjs --write`, so the bytes equal the official ones. `LICENSE.txt` and the attribution in each `NOTICE.txt` and README name the new commit.
- **What changed in the runtime since `be495ff`** (8 files, 287 insertions, 61 deletions; `docs/validation/2026-12-26-runtime-update.txt`): a 90-second deadline that stops model calls (already in the earlier comparison, DV-D9), public files fetched without cookies, MCP redirects refused, a saved link removed when the peer policy refuses it, an unknown consent answer counted as a decline (fail closed), Otari sign-in changes, and the clock that skips late calls. No change to what our sites register.
- **`reference/agentic-web`** was moved to that commit (`git checkout --detach`, after fetching from the official URL without changing any config), so the build, partner and serve scripts and `check-runtime` all use the pinned version. Its content is untouched. The upstream template `site.js` changed only in a comment (our `consent` already returns the card's answer unchanged), and `build_network.mjs` only in one warning text. Our generated files did not change on rebuild.
- **Rollback path.** The previous runtime is commit `bba4d2b` and earlier in this repository.

### RT-D2. DevOps `max_steps` raised from 12 to 20

- **Why.** Three partner rounds (compose, partner call, record) plus the peer list, the plan and the model summary are 12 tool steps, and the final answer needs one more. With 12 the real-browser check ended without a final answer.
- **Limits.** The pinned runtime sets no upper bound on a network's own `max_steps` (default 12; `runtime/runner.js`, `engine.js`), and the pinned reference documents none that we found. The per-message budgets (4 partner calls, 24 agent calls, 90 s) are unchanged. The official build and Stage One check passed with 20.
- **Side effect.** A called partner's step limit is the lower of its own value and the caller's, so the ceiling DevOps puts on a partner is now 20 instead of 12. Our three peers declare 12.
- **History note.** Commit `51223ca` raised the value in the `.hocon` only; its committed `deliveryos_devops.network.json` is stale (still 12). Commit `4a55266` adds the regenerated file, and HEAD holds 20 (`docs/validation/2026-12-26-generated-file-note.txt`). History is not rewritten.

## 13. Phase 6 decisions: cross-site integration (2026-12-26)

### XS-D2. The DevOps instructions name the three partner tools

- **Decision.** Step 2 of the DevOps instructions now says what `deliveryos_testing`, `deliveryos_repo` and `deliveryos_tasks` answer and when to consult or skip each, and the plan lists them in the order testing, repo, tasks so validated evidence can be carried forward (XS-D1).
- **Conflict.** `.kiro/steering/agent-development-guidelines.md` section 4 says peer names are not hardcoded in agent instructions. The entrant asked for the registered tool names (Phase 6 brief, 2026-12-26). The entrant's instruction is followed. Choice still depends on the published capability (`testing.*`, `repo.*`, `tasks.*`) and the plan is still validated against it by code.
- **Effect.** The three "instructions do not say when to call" build warnings are gone. Expanded instructions are 4,957 characters (guideline: under about 5,000). `max_steps` and the call budget are unchanged. Whether a live model follows the rules is NOT TESTED.

### XS-D3. Fixes from the first live-model runs (approved by the entrant, 2026-12-26)

- **CSP.** `connect-src` on all four sites now also allows `https://generativelanguage.googleapis.com` (Google AI Studio), so a second no-cost provider can be tried for BYOK-1. A page can now send requests, with the visitor's Google key, to that origin. Nothing else is widened.
- **Retry.** A run that stopped at the runtime's 90-second limit left an investigation that refused a new plan. The person can now press **Start a new investigation** on the Live Investigation screen once no request is waiting. The assistant cannot.
- **Planning.** The live model skipped Testing although post-deploy tests had failed. The instructions now say to consult Testing when `post_deploy_verification` failed.
- **Contrast.** The runtime's light agent cards and consent preview were unreadable on the dark pages. Site CSS overrides them.
- **Not solved.** A full three-partner investigation may still exceed 90 seconds with a slow model.

### XS-D4. Default partner deadline is 90 seconds (2026-12-26)

- The page deadline starts when the request is composed, so it includes the visitor's answer on the consent card. A live answer was stored as late at the old default of 20 seconds. The default is now 90, the runtime's own limit per message. The setting still accepts 5 to 90.
- Live models retype the partner's JSON and can break it. The validator quarantines that, and no repair is attempted.

### XS-D5. Release choices (entrant's Phase 7 brief, 2026-12-27)

- **Default provider.** Google AI Studio, model `models/gemini-3.5-flash-lite`, visitor's own key. The runtime's panel fills `gemini-3.8-flash` for a pasted Google key, so each `site.js` replaces only that preset. A key the panel does not recognize goes to the Provider URL, which is now Google.
- **Shorter Testing answer.** Category counts join the run finding (5 findings to 3, 2,792 to 2,262 characters) and `authoredBy` no longer follows the nested `responder`. Contract and validator unchanged.
- **One partner per message** is supported: a second plan is refused and names the next partner; stored records, not only memory, block a second ask.
- **Dates.** The machine clock (2026-12-26 UTC, 2026-12-27 IST) matches the entrant's date. A session had reported December 18. Earlier evidence dates are kept.

### XS-D6. Evidence travels as private data, so no model copies it (2026-12-27)

- **Status:** ACCEPTED. The entrant was given the proposal and answered "idk just do the right thing".
- **Problem (observed, `docs/validation/2026-12-27-p7-live-runs.txt`).** A partner's answer reached DevOps only by a model retyping about 2,500 characters of JSON twice. Gemini Flash-Lite often broke it. In run 2 the model also skipped `compose_peer_request`, asked two partners in plain words, and its chat text showed their unvalidated replies.
- **Decision.** Two named `sly_data` fields, using the unmodified runtime's `allow` rules:
  - down, DevOps to partner: `evidence_request` (the request `compose_peer_request` built);
  - up, partner to DevOps: `evidence_testing`, `evidence_repo`, `evidence_tasks` (the response the partner's own code built).
- **Rules that follow.** `record_peer_response` accepts evidence only from the private field. A JSON object typed by the model is dropped. An accepted answer returns its validated findings to the model. A partner's bridge now shares `build_evidence_response` only, so a plain-language request gets no record.
- **Changes SEC-15 and agent-development-guidelines section 6** ("v1 declares no allow block"). Those allow a later spec to name fields and record the change here. Private context stays deny-by-default for every other field.
- **Unchanged.** The validator, the content policy, the consent card, the runtime.
- **Not solved.** A model can still skip a step or misdescribe a result in the chat. The page's evidence view takes only validated answers.
- **Alternatives rejected.** Repairing broken JSON (weakens validation). A slower, stronger model (exceeded 90 s earlier). Shorter answers alone (tried, did not hold).

### XS-D7. DevOps gives each visitor message 180 seconds (2026-12-27)

- **Status:** ACCEPTED on the entrant's instruction: one message, three consent cards, a longer limit.
- **Problem (observed).** The pinned runtime gives a message 90 seconds. A live three-partner request did not finish in that time (live run 1). One partner per `continue` message is awkward, and in live run 3 the model skipped a step and then invented findings for Tasks.
- **Decision.** `sites/deliveryos-devops/site.js` adds 90 seconds to the deadline of each message's top context (`AssistantMount.extendMessageTime`). The runtime files stay byte for byte official. The limit stays finite, as spec section 3.1 ("Bound execution") requires; the spec gives no number.
- **Costs, stated plainly.** It wraps a private engine method (`_makeCtx`) of commit `3655714`, so the runtime's behavior is changed even though its files are not; check it after any runtime update. The runtime's out-of-time message still says 90 seconds. Partner networks run on DevOps's runtime, so only DevOps needs it. The page's own per-partner deadline is unchanged.
- **Not solved.** A longer limit does not stop a model from skipping a step or inventing text.
- **Alternatives rejected.** Editing the runtime files (breaks the unmodified copy). Keeping 90 seconds (one message did not finish). Removing the limit (against the spec).

## UI-1. Graphite redesign and a readable consent card (entrant's request, 2026-12-31)

- **Decision.** The four sites use a flat, dark, compact look in the spirit of dark coding-practice sites. No name, logo or asset of another product is used. Each site has its own shade of grey and accent: DevOps neutral graphite with orange, Testing green-grey with green, Repo blue slate with blue, Tasks plum-grey with violet. Shape and spacing live in `shared/ui/skin.css`; colours in `shared/ui/tokens.css` and each site's `:root`. This replaces the palette tables in the UI steering file.
- **Chat.** The consent card shows the evidence request's summary sentence instead of raw JSON; the request sent is unchanged. The runtime's "Private to you" block, which prints private fields as JSON, is hidden by CSS. The runtime files are not edited.
- **Rejected.** Third-party design skills or CSS frameworks: not needed for this look.

## UI-1. Graphite redesign and a readable consent card (entrant's request, 2026-12-31)

- **Decision.** The four sites use a flat, dark, compact look in the spirit of dark coding-practice sites. No name, logo or asset of another product is used. Each site has its own shade of grey and accent: DevOps neutral graphite with orange, Testing green-grey with green, Repo blue slate with blue, Tasks plum-grey with violet. Shape and spacing live in `shared/ui/skin.css`; colours in `shared/ui/tokens.css` and each site's `:root`. This replaces the palette tables in the UI steering file.
- **Chat.** The consent card shows the evidence request's summary sentence instead of raw JSON; the request sent is unchanged. The runtime's "Private to you" block, which prints private fields as JSON, is hidden by CSS. The runtime files are not edited.
- **Rejected.** Third-party design skills or CSS frameworks: not needed for this look.

## UI-2. Plain chat replies (entrant's request, 2026-12-31)

- **Problem.** The chat shows whatever the model writes, and the DevOps instructions asked for finding ids, so replies carried codes and could carry raw JSON.
- **Decision.** All four front agents are told to write plain sentences without JSON, code or field names; DevOps no longer asks for finding ids. `shared/plain-reply.js` also removes JSON and contract codes from the final reply before it is shown. Evidence, the page's analysis and partner answers are unaffected.
- **Not covered.** The runtime's per-agent activity pop-up, opened by clicking an agent card, still shows the first characters of each request as sent.
- **Rejected.** Editing the runtime files.
