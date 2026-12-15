# DeliveryOS Mesh: project status

Accurate as of the end of Phase 1 Pass 2 (2026-12-15). This file is committed in the Pass 2 docs commit, which follows `4c7010c`. If this file disagrees with the rules or a source file, the source file wins. Update it at the end of every pass.

## Phase and pass

- **Phase 1 (Foundation), Pass 2 is DONE.** Pass 3 is NOT started and waits for the entrant.
- No application code exists. `sites/deliveryos-*/` hold only `.gitkeep`.
- Nothing in Pass 2 was run against a site of ours. Every design statement in the Pass 2 docs is NOT TESTED.

## Done, with commits

| Commit | What |
| --- | --- |
| `e80e8d7`, `5d0c24b`, `1dc32f8` | Repo structure, rules snapshot, Phase 0 research and compliance docs |
| `b4ac45a`, `8d0a931`, `1f9eb55`, `3dd6bee`, `91d436f` | Phase 1 Pass 1: steering, evidence contract, organizer Q&A, independence declaration, STATUS |
| `4c7010c` | Pass 2: `docs/hosting-plan.md`, `docs/validation/2026-12-15-hosting-headers.txt`, Q7 draft |
| Pass 2 docs commit | `docs/architecture.md`, `sequence-diagrams.md`, `inference-plan.md`, `data-model.md`, `delivery-health-model.md`, H-8 decided, Q5a draft, this file |

## Next step: the Friday 2026-12-18 gate

1. The entrant creates a personal Cloudflare account with two-factor sign-in (`docs/hosting-plan.md` section 7).
2. Run **SPIKE-1** (Pages versus Workers Static Assets, `docs/hosting-plan.md` section 8.1).
3. Run **IP-S1** (service-worker scripted router with the unmodified runtime, `docs/inference-plan.md` section 3.3).
4. Save both outputs under `docs/validation/`. Then decide H-7 and, if IP-S1 fails, IP-D2.

**No other site code starts before both results are saved.**

Remaining Phase 1 work, not started (ASSUMPTION: Pass 3, as the entrant decides): D Kiro specs under `.kiro/specs/`; E hooks proposal; F.2 compliance-matrix update; F.3 full `docs/decisions.md` with IP-D1, DH-1 and H-8; contract v1.1.0 with `metrics[]` (DH-1); the gate report.

## Open items

| ID | Item | State |
| --- | --- | --- |
| **SPIKE-1** | Pages versus Workers: headers, 404, `.html` redirects, browser check on automated clients | Gate, Friday 2026-12-18 |
| **IP-S1** | Can a same-origin service worker act as a `mock: true` scripted router for the unmodified runtime? | Gate, Friday 2026-12-18. UNVERIFIED. |
| **A-1** | How faithfully a live model relays a peer answer into `website_record_peer_response`. That text is relayed by the model, not proof of the peer's exact words. | UNKNOWN. Measure in Phase 2. |
| **DH-1** | Peer health metrics: contract v1.1.0 adds `metrics[]`. Schema not written yet. The health score is the first scope cut. | ACCEPTED |
| H-7 | Cloudflare Pages or Workers Static Assets | UNDECIDED until SPIKE-1 |
| IP-D1 | `mock: true` on the submitted site, against the skill's "`mock: false` for a real site" | Proposed, if IP-S1 passes. Q5a drafted. |
| A-2 to A-4 | Trace signals for failed calls and consent; whether a hostile answer can stop the recorder call | UNVERIFIED or NOT TESTED |
| O-1 to O-5 | Contract open items (`specs/evidence-contract.md` section 11) | UNKNOWN |
| P-1 | Whether the build accepts a partner origin missing from `allowed_peers` | UNVERIFIED |

## Decisions

- **D-1 to D-13** are compliance-matrix rows DEC-1 to DEC-13 (`docs/compliance-matrix.md`). In brief:
  - D-1: one URL, DevOps.
  - D-2: four distinct origins.
  - D-3: manifest rules.
  - D-4: runtime unmodified.
  - D-5: labeled scripted no-key mode.
  - D-6: humans approve consequential actions.
  - D-7: all data simulated.
  - D-8: rollback is not an agent tool.
  - D-9: star topology.
  - D-10: hand-written validator.
  - D-11: JSDoc and `@ts-check`.
  - D-12: SVG charts and system fonts.
  - D-13: shared code copied with a drift check.
- **TOOL-1** (`docs/decisions.md`): dev-only Python contract check.
- **Hosting** (`docs/hosting-plan.md` section 9):
  - H-1: Cloudflare primary, with GitHub Pages as fallback before the submission is final only.
  - H-7: Pages versus Workers is UNDECIDED.
  - H-8 is decided: no coded-tool bundle.
  - H-2 to H-6 are recommendations awaiting the entrant.
- **Inference** (`docs/inference-plan.md` section 7):
  - IP-D1: `mock: true` if IP-S1 passes.
  - IP-D2: fallback, decided only if IP-S1 fails.
  - IP-D3: no funded proxy while Q5 is unanswered.
  - IP-D4: keep the template's BYOK default.
- **Health:** DH-1 ACCEPTED, as above.

## Organizer questions (`docs/organizer-qa.md`)

| Q | State |
| --- | --- |
| Q1, Q3, Q4, Q5, Q6 | Posted 2026-12-15 in forum topic 46206. **UNANSWERED** as reported by the entrant. The assistant cannot read the topic (HTTP 403). |
| Q7 | Drafted 2026-12-15: host changes and redeploys after the deadline. **Not posted. UNANSWERED.** |
| Q5a | Drafted 2026-12-15: `mock: true` for scripted mode versus the skill's `mock: false`. **Not posted. UNANSWERED.** |

Q2 was withdrawn.

## Facts never to forget

- **Deadlines.**
  - Submission ends **Monday, January 11, 2027, 8:00 am PT** (`docs/hackathon-rules.md` line 9). The Submission cannot change afterward except as rules line 135 permits.
  - Internal deadline: **January 4, 2027**.
  - Judging ends Monday, January 18, 2027, 5:00 pm PT. Every site stays public, free and login-free until then.
- **Hosting.**
  - **DevOps is the single submitted URL.** Four distinct origins.
  - No fallback host can rescue the submitted URL after the deadline.
- **Runtime and evidence.**
  - The official runtime is unmodified.
  - A peer's answer reaches the DevOps model before our code can validate it. Containment is the defense (`docs/architecture.md` section 8).
- **Labeling.**
  - Scripted mode is always labeled and never presented as live AI.
  - All data is synthetic and labeled simulated.
- **Approval.** The rollback runs only from a trusted Approve click.
- **Ways of working.**
  - Never push without asking.
  - Never commit without being told.
  - Never claim "verified" without saved output.
  - Never invent values. Mark them UNKNOWN and ask.
- **Spec target.** MVP Profile 0.2 at `fd872b9`, compatible with 0.3.

## File map

- **Instructions and rules:** `docs/master-prompt.md`, `docs/hackathon-rules.md`.
- **Compliance and decisions:** `docs/compliance-matrix.md`, `docs/decisions.md`, `docs/organizer-qa.md`.
- **Phase 0:** `docs/research-report.md`, `docs/judging-map.md`, `docs/submission-checklist.md`.
- **Pass 2 design:**
  - `docs/hosting-plan.md`, `docs/architecture.md` and `docs/sequence-diagrams.md`.
  - `docs/inference-plan.md`, `docs/data-model.md` and `docs/delivery-health-model.md`.
- **Evidence:** `docs/validation/`, including `2026-12-15-hosting-headers.txt` and the `phase0/` logs.
- **Contract:** `specs/evidence-contract.md` and `.schema.json` (v1.0.0). `tools/validate_contract.py` is the dev-only check.
- **Steering:** `.kiro/steering/`, 9 files. Always included: product-vision, architecture-standards, security-requirements, hackathon-compliance, project-state.
- **Official repo:** `reference/agentic-web`, a read-only clone, git-ignored.
