# demo-and-release: tasks

Phases 6 and 7, after the Phase 5 gate is approved. Nothing here is started. Done means tests pass and output is saved under `docs/validation/`. Legend as in `mesh-foundation/tasks.md`. Target dates are JUDGMENT, working back from the internal deadline of Monday, January 4, 2027.

- [ ] **RL-1. Scenario controls.** Per design section 1, on Command Center.
  - Deps: Phase 5 gate. Tests: AC-release-1.1, 1.2 (component test with the scripted model). Evidence: `<date>-rl-1-scenarios.txt`.
- [ ] **RL-2. Decide XS-O1.** The entrant picks among the options in design section 2. Record it in `docs/decisions.md`.
  - Deps: none. Tests: input to AC-release-2.3.
- [ ] **RL-3. Failure-path controls.** Build the chosen options, each labeled. Test that the "simulated hostile response" label is present wherever that answer appears.
  - Deps: RL-2. Tests: AC-release-2.1 to 2.3. Evidence: `<date>-rl-3-failure-demo.txt`.
- [ ] **RL-4. Scripted mode decision (first scope cut).** The entrant keeps or cuts it. If kept: IP-S1, then IP-D1 or IP-D2, then build and label. If cut: a scan shows no mention of it in UI copy, READMEs or the description draft.
  - Deps: RL-1. Tests: AC-release-3.1 to 3.3. Evidence: `<date>-rl-4-scripted.txt`.
- [ ] **RL-5. End-to-end harness.** Decide RL-O1, then build `tests/e2e/` per design section 3.
  - Deps: RL-1, RL-4. Tests: AC-release-4.1 to 4.3. Evidence: `<date>-rl-5-e2e.txt`.
- [ ] **RL-6. Accessibility sweep.** Contrast test on all sites, manual keyboard and screen-reader checklist per site.
  - Deps: RL-1. Tests: AC-release-5.1, 5.2. Evidence: `<date>-rl-6-a11y.txt`.
- [ ] **RL-7. Security sweep.** All security tests on one commit, plus the full-history secret scan.
  - Deps: RL-3. Tests: AC-release-6.1, 6.2. Evidence: `<date>-rl-7-security.txt`. Rows: S1, S3.
- [ ] **RL-8. Release deployment.** `release` branch, four projects, headers, HT-1 to HT-10, deployed `check_partner.mjs`, clean-browser test, official validation script if published. Re-check upstream for runtime changes first.
  - Deps: RL-5 to RL-7. Tests: AC-release-7.1 to 7.5. Evidence: `<date>-rl-8-release.txt`. Rows: U1 to U6, P2, T1, J1. Target: by Wednesday, December 30, 2026 (JUDGMENT).
- [ ] **RL-9. Description, screenshots and claims map.** Draft the description in English, map every claim to evidence (design section 5), take screenshots from the deployed site.
  - Deps: RL-8. Tests: AC-release-9.1, 9.3, 9.4. Rows: U7, U10, U11, U12, O4.
- [ ] **RL-10. Video.** Record under 2 minutes per `docs/submission-checklist.md`, upload publicly to YouTube, check length and visibility signed out.
  - Deps: RL-8. Tests: AC-release-9.2. Evidence: `<date>-rl-10-video.txt` (URL, duration, visibility check). Rows: U8, U9.
- [ ] **RL-11. Submit.** Enter the submission with the DevOps URL by Monday, January 4, 2027. The entrant submits; the assistant does not.
  - Deps: RL-9, RL-10. Tests: AC-release-9.5. Rows: D1, U1.
- [ ] **RL-12. Final compliance report.** Every matrix row with its state and evidence.
  - Deps: RL-11. Tests: AC-release-10.1.
- [ ] **RL-13. Uptime checks.** HT-1 and HT-2 re-run at least weekly until January 18, 2027, 5:00 pm PT, each saved.
  - Deps: RL-11. Tests: AC-release-8.1, 8.2. Rows: D2, T1.

## Acceptance check for the spec as a whole

1. RL-8 evidence shows every deployed check passing, or each deviation recorded.
2. The submission is entered by January 4, 2027, and the evidence files listed above exist.
3. The final compliance report has no row marked VERIFIED without an evidence file.
