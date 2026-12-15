# demo-and-release: requirements

Phase 1 Pass 3, 2026-12-15 (UTC). Labels follow `docs/architecture.md` section 1. No code exists, so every behavior below is NOT TESTED. Acceptance criteria are `AC-release-<n>.<m>`, a short form of the spec name (JUDGMENT).

## Purpose and scope

Phases 6 and 7: demo controls, the end-to-end browser test, accessibility and security sweeps, public deployment, staying up through judging, and the submission. Dates are binding (`.kiro/steering/hackathon-compliance.md`):

- Internal deadline: **Monday, January 4, 2027**, deployed, video recorded, submission entered.
- Submission Period ends **Monday, January 11, 2027, 8:00 am PT** (rules line 9). No changes afterward except as rules line 135 permits.
- Judging ends **Monday, January 18, 2027, 5:00 pm PT**. All four sites stay public, free and without login until then (rules line 106).

Compliance rows advanced: D1, D2, P2, P3, T1, T2, U1 to U12, J1 to J3, O1 to O4, E1, E2, S1 to S3, C1.

## Requirements

### R1. Scenario controls

- AC-release-1.1. Command Center SHALL let a visitor start scenario 1, variant 1b, scenario 2 and scenario 3. Each control SHALL start a real investigation through the official mechanism, not a replay.
- AC-release-1.2. Each control SHALL say the data is simulated and which incident it opens.

### R2. Showing failure paths honestly (XS-O1)

- AC-release-2.1. Every failure path shown on the deployed site or in the video SHALL be real or labeled. A prepared hostile answer fed through the validator SHALL be labeled "simulated hostile response" and never shown as a real peer answer (`docs/data-model.md` section 9).
- AC-release-2.2. A real consent decline by the visitor SHALL be demonstrable on the deployed site and end as `consent_declined`.
- AC-release-2.3. For unreachable, timeout and policy denial, the entrant SHALL choose among the options in `design.md` section 2 before the video is recorded. UNDECIDED.

### R3. Scripted mode (OPTIONAL stretch, first scope cut, D-5 revised)

- AC-release-3.1. Built only if the entrant keeps it after the core is done. If kept, IP-S1 runs first and IP-D1 or IP-D2 is decided (`docs/inference-plan.md` sections 3 and 7).
- AC-release-3.2. If built, every scripted answer SHALL be labeled scripted wherever it appears, and never presented as live AI (D-5).
- AC-release-3.3. If cut, no UI, README, description or video SHALL mention it as a feature (hackathon-compliance rule 6).

### R4. End-to-end test

- AC-release-4.1. `tests/e2e/` SHALL run scenario 1 in headless Chrome across four separate local origins, plus one peer-failure case, driving Chrome over the DevTools protocol with `--proxy-server` and `--host-resolver-rules` so it cannot reach a real host (testing-standards section 2).
- AC-release-4.2. The test SHALL exit 2 when Chrome is missing, as the official check does.
- AC-release-4.3. The model for this test is open item RL-O1. No real key is used locally (architecture-standards section 9).

### R5. Accessibility

- AC-release-5.1. The token contrast test (AC-mesh-foundation-7.2) SHALL pass on all four sites.
- AC-release-5.2. A manual keyboard and screen-reader checklist per site SHALL be saved under `docs/validation/`.

### R6. Security sweep

- AC-release-6.1. All required security tests (testing-standards section 5) SHALL pass on the release commit: injection corpus, gate tests and the saved gate mutation run, banned APIs, secrets, third-party scripts, D-3 manifest rules.
- AC-release-6.2. `git log -p` over the full history SHALL pass the secret scan, with output saved (S3).

### R7. Deployment (H-1, H-2, H-3)

- AC-release-7.1. All four sites SHALL deploy from a `release` branch with previews off, on the Cloudflare product chosen in H-7.
- AC-release-7.2. HT-1 to HT-10 (`docs/hosting-plan.md` section 8.2) SHALL pass on each origin, or each deviation SHALL be recorded.
- AC-release-7.3. Deployed `check_partner.mjs` in both forms SHALL pass for each peer from the DevOps origin.
- AC-release-7.4. A clean-browser test SHALL show DevOps opens with no login, and that the BYOK panel works with a judge-style key on HTTPS (BYOK-1 path).
- AC-release-7.5. The official validation script SHALL be run if published. Its absence on the check date SHALL be recorded.

### R8. Staying up

- AC-release-8.1. The plan in `docs/hosting-plan.md` section 7 SHALL be followed, with HT-1 and HT-2 re-run and saved at least weekly from submission to January 18, 2027, 5:00 pm PT. JUDGMENT on the interval.
- AC-release-8.2. After January 11, 2027, 8:00 am PT, a redeploy SHALL only restore what the video and description show. Q7 asks the organizers about this. UNANSWERED.

### R9. Submission

- AC-release-9.1. The Devpost description SHALL make only the claims in product-vision "What we will claim", each backed by a saved check, and none of "What we will not claim".
- AC-release-9.2. The video SHALL be under 2 minutes, public on YouTube, show the browser, include the entrant explaining the project, and contain no third-party trademarks or copyrighted music (rules line 91; `docs/submission-checklist.md`).
- AC-release-9.3. One or more screenshots SHALL be attached. All materials SHALL be in English.
- AC-release-9.4. The submission SHALL disclose AI-assisted development (Q6 answered yes, discussions lines 44-47) and answer the employee field truthfully (discussions lines 151-154).
- AC-release-9.5. The submitted URL SHALL be the DevOps origin (D-1).

### R10. Final compliance report

- AC-release-10.1. Every compliance-matrix row SHALL be VERIFIED with an evidence file, BLOCKED, or marked not applicable with a reason. No row is VERIFIED without saved output.

## Open items

| ID | Item | Label |
| --- | --- | --- |
| RL-O1 | Which model the end-to-end test uses: the scripted mode if built, or a test-only loopback router that answers fixed completions. Whether the runtime's BYOK panel accepts a custom loopback base URL is UNVERIFIED. | UNDECIDED |
| XS-O1 | How unreachable, timeout and policy denial are shown on the deployed mesh | UNDECIDED |
| Q7 | Hosting changes after the deadline | Drafted, not posted |
| RULES-1 | Live rules re-capture | PENDING, entrant to paste |
