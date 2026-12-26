# DeliveryOS Mesh: project status

Accurate as of the end of Phase 5 (2026-12-26 UTC by the machine clock). The hash of the latest commit is in `git log -1`. If this file disagrees with the rules or a source file, the source file wins. Update it at the end of every pass.

## Phase and pass

- **Phases 1 to 4 are DONE and PUSHED** (origin/main `b58588b`, `docs/validation/2026-12-18-phase4-push.txt`).
- **Phase 5 (Tasks site, DevOps peer wiring, runtime update) is BUILT, DEPLOYED and CHECKED. It is NOT pushed.** Summary: `docs/validation/phase5-summary.txt`; matrix section O; decisions section 12.
- **Do NOT push without the entrant. Do NOT start Phase 6 without approval.**
- **BYOK-1 is OPEN.** No live model has ever run. Stage One P2 is skipped on all four sites.
- Live: https://deliveryos-devops.pages.dev (the URL to submit), https://deliveryos-testing.pages.dev, https://deliveryos-repo.pages.dev, https://deliveryos-tasks.pages.dev
- Runtime: upstream `3655714f0182f834c561b78ba012a9c604b569c1`, unmodified, all four sites.
## Done, with commits

| Commit | What |
| --- | --- |
| `e80e8d7` to `1dc32f8` | Structure, rules snapshot, Phase 0 research and compliance docs |
| `b4ac45a` to `91d436f` | Pass 1: steering, evidence contract, organizer Q&A, independence declaration, STATUS |
| `4c7010c` | Hosting plan, header evidence, Q7 draft |
| `ab45ae3` | Architecture, sequences, inference, data, health; H-8; Q5a draft |
| `1ab5072` | Organizer replies logged; D-5 revised; BYOK-1 gate; runtime-head evidence |
| Pass 3 commit | Step 0 alignment, 7 Kiro specs (21 files), hooks proposal, full decision log, gate report, five stale texts aligned with D-5 |

## Next step: the entrant reviews Phase 5 and decides on the push. BYOK-1 stays OPEN.

BYOK-1 (OBSERVED, entrant's browser, keys never in files or chat; details in `docs/validation/2026-12-18-byok-1.txt`):

- **OpenRouter Connect on the Testing page:** the connect flow worked, then every answer ended in HTTP 429 on free models. INCONCLUSIVE, not a pass.
- **Anthropic direct and a partner call on a live model:** NOT TESTED. The entrant has no key and cannot spend money. Free routes need a CSP change, which needs the entrant's approval.
- Live AI inference on the DevOps site has NEVER been run. Every DevOps browser check uses a scripted router and says so.
- When a key exists: rerun on the deployed pages, extend the evidence file, update `docs/inference-plan.md` section 4.1, then delete the saved setups and revoke the keys.

## Open items

| ID | Item | State |
| --- | --- | --- |
| **SPIKE-1** | Pages versus Workers | DONE 2026-12-15; Pages chosen (H-7) |
| **BYOK-1** | BYOK with OpenRouter and Anthropic direct | OPEN. OpenRouter inconclusive (HTTP 429 on free models). Anthropic direct untested; whether the entrant's organization allows browser calls is UNKNOWN. |
| **RULES-1** | Live rules re-capture. The fetch returned HTTP 403 on 2026-12-15. | PENDING: entrant to paste the page text |
| **Otari credits** | **ENTRANT TO CONFIRM: were any received? yes/no.** If no, the independence declaration wording needs a fix (not edited here). | PENDING |
| H-4 | Custom domain. Accepted as written ("your call"), but whether to buy one was not stated. ASSUMPTION: none is bought. | Entrant to confirm |
| H-7 | Cloudflare product | DECIDED by the entrant: Pages (2026-12-15) |
| DV-O1 | `compose_peer_request` effect | DECIDED 2026-12-18: `write` (DV-D4) |
| MF-O1, MF-O3, XS-O1, XS-O2, RL-O1 | Spec decisions | DEFERRED to the start of their specs. |
| IP-S1 | Scripted router spike | Optional, not a gate. UNVERIFIED. |
| A-1 to A-5, O-1 to O-5, P-1 | Runtime and contract unknowns | UNKNOWN or UNVERIFIED; settled in `cross-site-integration` |
| DH-1 | Contract v1.1.0 `metrics[]` | ACCEPTED; task MF-13 in Phase 2 |

**Discrepancy RULES-1.** Discussions line 17 quotes the video rule as "must include the Entrant explaining the Project (not AI generated)". Rules line 91 says "should include the Entrant explaining the Project". An organizer reply says "not AI generated" "applies to the images themselves" (discussions lines 31-32). Rules line 262: the Official Rules prevail.

## Decisions in force (`docs/decisions.md`)

- **D-5 revised:** BYOK is the judge path ("Judges will have their own LLM keys. Fallback is optional.", organizer comment, discussions lines 7-10, not a rule; rules line 106 unchanged). Scripted mode is an OPTIONAL stretch and the **first** scope cut; the health score is the **second**. No funded proxy.
- D-1 to D-13 with rejected alternatives. TOOL-1.
- H-1 to H-6 ACCEPTED by the entrant (2026-12-15). H-7 DECIDED (Pages). H-8 DECIDED: no coded-tool bundle.
- DH-1 ACCEPTED. IP-D0 and IP-D3 ACCEPTED. IP-D1 and IP-D2 apply only if the scripted mode is kept.

## Organizer questions (`docs/organizer-qa.md`)

| Q | State |
| --- | --- |
| Q6 | ANSWERED: yes (discussions lines 44-47) |
| Q5 | PARTLY: judges bring keys (lines 7-10); credits claimed (lines 266-269) |
| Q1, Q3, Q4 | UNANSWERED (posted 2026-12-15, topic 46206) |
| Q7 | Drafted, not posted |
| Q5a | Drafted, not posted. Matters only if the scripted mode is kept; otherwise withdrawn. |

## Facts never to forget

- **Deadlines.** Submission ends Monday, January 11, 2027, 8:00 am PT (rules line 9); no changes afterward except as rules line 135 permits. Internal deadline January 4, 2027. Judging ends Monday, January 18, 2027, 5:00 pm PT; all sites public and free until then.
- **Hosting.** DevOps is the single submitted URL. Four distinct origins.
- **Runtime.** Unmodified, pinned to `3655714` (RT-D1). The reference checkout is at that commit. Check upstream before each milestone.
- **Rollback.** Only a trusted Approve click, plus the `site.js` dialog for the irreversible action (discussions line 243). All data simulated.
- **Containment.** A peer answer reaches the DevOps model before our code can validate it. Containment is the defense.
- **Local runs.** Two sites share a loopback host name, so no real key locally. Live-model checks run on deployed HTTPS origins.
- **Ways of working.** Never push without asking. Never commit without being told. Never claim "verified" without saved output. Never invent values.

## File map

- Rules and instructions: `docs/master-prompt.md`, `docs/hackathon-rules.md`.
- Compliance and Q&A: `docs/compliance-matrix.md`, `docs/decisions.md`, `docs/organizer-qa.md`, `docs/phase1-gate-report.md`.
- Phase 0: `docs/research-report.md`, `docs/judging-map.md`, `docs/submission-checklist.md`.
- Design: `docs/hosting-plan.md`, `architecture.md`, `sequence-diagrams.md`, `inference-plan.md`, `data-model.md`, `delivery-health-model.md`, `hooks-proposal.md`.
- Specs: `.kiro/specs/` (7 specs, 21 files); contract `specs/evidence-contract.md` and `.schema.json` (v1.0.0); dev-only check `tools/validate_contract.py`.
- Evidence: `docs/validation/` (`2026-12-15-hosting-headers.txt`, `2026-12-15-runtime-head.txt`, `2026-12-15-devpost-discussions.txt`, `2026-12-14-evidence-contract-jsonschema.txt`, `phase0/`).
- Steering: `.kiro/steering/`, 9 files. Official repo: `reference/agentic-web`, read-only, git-ignored.

## Resume note

Re-read this file and `docs/master-prompt.md`, then wait for the entrant. Standing items: H-2a (Direct Upload, name the commit on every deploy, never delete or recreate a project); the licence for our own code is DEFERRED; health score and scripted mode stay cut; the "No cruse block" build warning is expected; the analysis on the sites is rule-based, never call it AI analysis; DevOps `max_steps` is 20 (RT-D2); keyboard and screen-reader checks are not done.
