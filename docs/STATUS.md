# DeliveryOS Mesh: project status

Accurate as of Phase 7 work on 2026-12-27 (IST). The hash of the latest commit is in `git log -1`. If this file disagrees with the rules or a source file, the source file wins.

## Phase and pass

- **Phases 1 to 6 are DONE and PUSHED** (origin/main `fe8e87a`).
- **Phase 7 (release readiness) is IN PROGRESS. NOT pushed.** Do NOT push or submit without the entrant.
- **Live now: DevOps from `594ede7`; Testing, Repo, Tasks from `3218e72`** (XS-D6: partner requests and evidence travel as named private fields, so no model copies them).
- **XS-D7 DEPLOYED (DevOps only), approved by the entrant:** each visitor message gets 180 s instead of the runtime's 90 s (`site.js`; runtime files unmodified). On the live DevOps site: deployed checks 25/25, official Stage One PASS without a key; with a scripted model, the local copy of the same files against the deployed partners ran one message for 127 s and passed 49/49 (`docs/validation/2026-12-27-p11-*`). **Never tried with a live model.**
- **P2 PASSED on this deployment** with a real Gemini request (`2026-12-27-p2-gemini-bf0e0f4.txt`). Still waiting: the entrant's one-message live test.
- **UI-2 plain chat replies committed (`5ea170a`), NOT deployed:** no JSON or finding codes in replies (instructions plus `shared/plain-reply.js`). Local checks pass (`2026-12-31-p13-*`). Never tried with a live model; the networks changed, so the live run must be repeated.
- **UI-1 redesign committed (`d7ac65f`), NOT deployed** (2026-12-31). Graphite look with a grey shade per site; the consent card shows a plain sentence instead of JSON. Local checks pass (`docs/validation/2026-12-31-p12-*`). Preview pictures in `preview/` (not in git). Waiting for the entrant's approval of the look. Deploying it means all four sites, then deployed checks, P2 and one live run again.
- **BYOK-1 PASSED (observed).** Default: Google AI Studio, `gemini-3.5-flash-lite`.
- **Live run 4 PASSED: one message, all three partners accepted** (`2026-12-27-p7-live-runs.txt`; chat and page screenshots). RCA confidence high, PR-LED-87 likely cause, nothing missing. One success only; runs 1 to 3 failed or partly failed.
- **Entrant reports testing all four sites individually, all fine** (2026-12-27). Their report only; no output saved.
- Live URLs: https://deliveryos-devops.pages.dev (to submit), https://deliveryos-testing.pages.dev, https://deliveryos-repo.pages.dev, https://deliveryos-tasks.pages.dev
- Runtime: upstream `3655714f0182f834c561b78ba012a9c604b569c1`, unmodified.
## Done, with commits

| Commit | What |
| --- | --- |
| `e80e8d7` to `1dc32f8` | Structure, rules snapshot, Phase 0 research and compliance docs |
| `b4ac45a` to `91d436f` | Pass 1: steering, evidence contract, organizer Q&A, independence declaration, STATUS |
| `4c7010c` | Hosting plan, header evidence, Q7 draft |
| `ab45ae3` | Architecture, sequences, inference, data, health; H-8; Q5a draft |
| `1ab5072` | Organizer replies logged; D-5 revised; BYOK-1 gate; runtime-head evidence |
| Pass 3 commit | Step 0 alignment, 7 Kiro specs (21 files), hooks proposal, full decision log, gate report, five stale texts aligned with D-5 |

## Next step

1. Entrant: review `docs/submission-drafts.md`, record the video, save screenshots, confirm eligibility, fill the Devpost form.
2. Ask before pushing or deploying. Internal deadline January 4, 2027.

Drafts: `docs/submission-drafts.md`; checklist: `docs/submission-checklist.md`. Entrant: video, screenshots, form, eligibility, weekly uptime checks.

## Open items

| ID | Item | State |
| --- | --- | --- |
| **SPIKE-1** | Pages versus Workers | DONE 2026-12-15; Pages chosen (H-7) |
| **BYOK-1** | Two providers with a reply and a tool call, plus one partner call | PASSED (observed 2026-12-26) |
| **RULES-1** | Live rules re-capture | CLOSED 2026-12-27: the entrant's saved page matches our copy (`docs/validation/2026-12-27-rules-live.txt`) |
| **Otari credits** | None received. Declaration corrected 2026-12-27. | CLOSED |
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

Re-read this file and `docs/master-prompt.md`, then wait for the entrant. Standing items: H-2a (Direct Upload, name the commit on every deploy, never delete or recreate a project); our own code is Apache-2.0 (LIC-1); health score and scripted mode stay cut; the "No cruse block" build warning is expected; the analysis on the sites is rule-based, never call it AI analysis; DevOps `max_steps` is 20 (RT-D2); keyboard and screen-reader checks are not done.
