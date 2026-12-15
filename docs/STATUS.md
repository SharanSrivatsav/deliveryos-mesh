# DeliveryOS Mesh: project status

Accurate as of the Phase 1 Pass 2 closeout (2026-12-15). Committed in the closeout commit after `ab45ae3`. If this file disagrees with the rules or a source file, the source file wins. Update it at the end of every pass.

## Phase and pass

- **Phase 1 (Foundation), Pass 2 is DONE.** Pass 3 is NOT started and waits for the entrant.
- No application code exists (`sites/deliveryos-*/` hold only `.gitkeep`), so every design statement in the Pass 2 docs is NOT TESTED.

## Done, with commits

| Commit | What |
| --- | --- |
| `e80e8d7` to `1dc32f8` | Structure, rules snapshot, Phase 0 research and compliance docs |
| `b4ac45a` to `91d436f` | Pass 1: steering, evidence contract, organizer Q&A, independence declaration, STATUS |
| `4c7010c` | Hosting plan, header evidence, Q7 draft |
| `ab45ae3` | Architecture, sequences, inference, data, health; H-8 decided; Q5a draft |
| Closeout commit | Organizer replies logged; D-5 revised (scripted mode demoted); BYOK-1 gate; runtime-head evidence; discussions file |

## Next step: the Friday 2026-12-18 gates

1. The entrant creates a personal Cloudflare account with two-factor sign-in.
2. Run **SPIKE-1**: Pages versus Workers (`docs/hosting-plan.md` section 8.1).
3. Run **BYOK-1**: BYOK from a static site with at least two providers (`docs/inference-plan.md` section 4.1). The entrant picks the providers and holds the keys.
4. Save both outputs under `docs/validation/`, then decide H-7. IP-S1, the scripted router spike, is optional and no longer gates site code (D-5 revised).

## Pass 3 inputs

- **Rollback dialog.** The `irreversible` rollback action needs a confirmation dialog in `site.js` as well as the Approve flow. Stage 1 "checks that the page asks before an irreversible one" (discussions file line 243; line 242 before the header line was added).
- **Current runtime only.** Copies from before 11 December fail with "Duplicate website tool" (same line). The clone HEAD is `be495ff` (2026-12-14). The runtime folder last changed in `0d81292` (2026-12-13). Upstream main `9fd1342` is 21 commits ahead, but only `docs/agentic_websites.md` changed. Evidence: `docs/validation/2026-12-15-runtime-head.txt`. Re-check before copying the runtime.
- **Validation script.** The official script is unpublished: none appeared upstream as of the check above. Check before each milestone.
- **ENTRANT TO CONFIRM: Otari credits received? yes/no.** The organizer comment says "apparently all the credits have already been claimed" (discussions lines 266-269). If no, the independence declaration wording needs fixing. It is not edited here.
- **Employee field.** The entrant must answer the employee field on the submission form truthfully. It is now optional (discussions lines 151-154).
- **Conflicts from D-5 revised.**
  - Steering `hackathon-compliance.md` ("Never ... Rely on a judge supplying a key") and `product-vision.md` (judges need "no API key").
  - Master prompt sections 3 item 7 and 11.
  - Compliance-matrix rows T1, DEC-5 and the Q5 and Q6 rows.
  - `delivery-health-model.md` ("first" scope cut).

  All still describe the old D-5. They need updating in Pass 3, or the entrant must say which governs (`docs/decisions.md` D-5).
- **Remaining Phase 1 work.** ASSUMPTION: Pass 3, as the entrant decides.
  - D: Kiro specs.
  - E: hooks proposal.
  - F.2: matrix update.
  - F.3: full `docs/decisions.md`.
  - Contract v1.1.0 with `metrics[]` (DH-1).
  - The gate report.

## Open items

| ID | Item | State |
| --- | --- | --- |
| **SPIKE-1** | Pages versus Workers: headers, 404, `.html` redirects, browser check on automated clients | Gate, Friday 2026-12-18 |
| **BYOK-1** | BYOK works from a static site with at least two providers | Gate, Friday 2026-12-18 |
| **IP-S1** | Scripted router as a same-origin service worker | Optional, no longer a gate. UNVERIFIED. |
| **A-1** | How faithfully a live model relays a peer answer into `website_record_peer_response`. That text is relayed by the model, not proof of the peer's exact words. | UNKNOWN. Measure in Phase 2. |
| **DH-1** | Contract v1.1.0 adds `metrics[]`. The schema is not written. The health score is the second scope cut, after the scripted mode. | ACCEPTED |
| **RULES-1** | **Live rules re-capture PENDING. The entrant must paste the page text.** The fetch of `https://cognizant-agenticweb.devpost.com/rules` returned HTTP 403 on 2026-12-15, and it was not retried. See the discrepancy below. | PENDING |
| H-7 | Cloudflare Pages or Workers Static Assets | UNDECIDED until SPIKE-1 |
| A-2 to A-5 | Trace signals; recorder call; consent visibility; rollback dialog (A-5) | UNVERIFIED or NOT TESTED |
| O-1 to O-5, P-1 | Contract open items; build acceptance of an unlisted partner origin | UNKNOWN or UNVERIFIED |

**Discrepancy RULES-1.** The entrant at discussions line 17 (line 16 before the header line was added) quotes the video requirement as "must include the Entrant explaining the Project (not AI generated)". `docs/hackathon-rules.md` line 91 says "should include the Entrant explaining the Project", with no "not AI generated". An organizer reply says the "not AI generated" rule "applies to the images themselves" (discussions lines 31-32). Rules line 262 says the Official Rules prevail.

## Decisions

- **D-1 to D-13** are compliance-matrix rows DEC-1 to DEC-13.
  - **D-5 is revised (`docs/decisions.md`):** BYOK is the judge path, and the scripted mode is an optional stretch and the first scope cut.
  - The basis is "Judges will have their own LLM keys. Fallback is optional." That is an organizer comment, not a rule (discussions lines 7-10). Rules line 106 is unchanged.
- **TOOL-1:** dev-only Python contract check.
- **Hosting:**
  - H-1: Cloudflare primary, GitHub Pages fallback before the submission is final only.
  - H-7: UNDECIDED.
  - H-8: decided, no coded-tool bundle.
- **Inference:**
  - IP-D0: D-5 revised.
  - IP-D1 and IP-D2: only if scripted mode is kept.
  - IP-D3: no funded proxy.
  - IP-D4: keep the template's BYOK default.

## Organizer questions (`docs/organizer-qa.md`)

| Q | State |
| --- | --- |
| Q6 | **ANSWERED: yes**, in another entrant's thread (discussions lines 40 and 44-47) |
| Q5 | **PARTLY**: judges bring their own keys and a fallback is optional (lines 7-10); credits all claimed (lines 266-269) |
| Q1, Q3, Q4 | **UNANSWERED** (posted 2026-12-15, topic 46206) |
| Q7, Q5a | Drafted, **not posted**, UNANSWERED |

The replies come from an entrant-copied file with no URL or capture time. The assistant cannot read Devpost (HTTP 403). Q2 was withdrawn.

## Facts never to forget

- **Deadlines.**
  - The submission ends **Monday, January 11, 2027, 8:00 am PT** (rules line 9). It cannot change afterward except as rules line 135 permits.
  - Internal deadline: **January 4, 2027**.
  - Judging ends Monday, January 18, 2027, 5:00 pm PT. All sites stay public and free until then.
- **Hosting.** DevOps is the single submitted URL. There are four distinct origins. No fallback host can rescue the submitted URL after the deadline.
- **Runtime.** The official runtime is unmodified, and copied from the current checkout.
- **Containment.** A peer's answer reaches the DevOps model before our code can validate it. Containment is the defense (`docs/architecture.md` section 8).
- **Simulation.** The rollback runs only from a trusted Approve click. All data is synthetic and labeled simulated. Scripted output, if built, is never shown as live AI.
- **Ways of working.** Never push without asking. Never commit without being told. Never claim "verified" without saved output. Never invent values.

## File map

- **Rules and instructions:** `docs/master-prompt.md`, `docs/hackathon-rules.md`.
- **Compliance and Q&A:** `docs/compliance-matrix.md`, `docs/decisions.md`, `docs/organizer-qa.md`.
- **Phase 0:** `docs/research-report.md`, `docs/judging-map.md`, `docs/submission-checklist.md`.
- **Pass 2 design:**
  - `docs/hosting-plan.md`, `docs/architecture.md`, `docs/sequence-diagrams.md`.
  - `docs/inference-plan.md`, `docs/data-model.md`, `docs/delivery-health-model.md`.
- **Evidence:** `docs/validation/`.
  - `2026-12-15-hosting-headers.txt`.
  - `2026-12-15-runtime-head.txt`.
  - `2026-12-15-devpost-discussions.txt` (entrant's copy).
  - `phase0/`.
- **Contract:** `specs/evidence-contract.md` and `.schema.json` (v1.0.0). `tools/validate_contract.py` is the dev-only check.
- **Steering:** `.kiro/steering/`, 9 files. **Official repo:** `reference/agentic-web`, read-only, git-ignored.
