# cross-site-integration: tasks

Phase 5, after the Phase 4 gate is approved. State on 2026-12-27: `docs/validation/2026-12-27-integration-gate.txt`. Done means tests pass and output is saved under `docs/validation/`. Legend as in `mesh-foundation/tasks.md`.

- [x] **XS-1. Decide O-1.** Re-read the spec at `fd872b9` and the skill for a capability field. Record the choice in `docs/decisions.md`. Move capability ids in the three peers if needed and rebuild them.
  - Deps: Phase 4 gate. Tests: AC-xsi-1.1, 1.2. Evidence: `<date>-xs-1-o1.txt` (quotes with file and line, rebuild output).
- [x] **(substitute, see 2026-12-27-integration-gate) XS-2. Read the official linking tests and P-1.** Record their serving approach (design section 4). Run the P-1 build experiment.
  - Deps: none. Tests: input to AC-xsi-5.4, 6.1. Evidence: `<date>-xsi-p1.txt`.
- [x] **XS-3. Seed consistency test.** `tests/integration/seed-consistency.test.mjs` over the four seeds.
  - Deps: XS-1. Tests: AC-xsi-8.1. Evidence: `<date>-xs-3-seeds.txt`. Rows: DEC-7.
- [x] **XS-4. Partner tools and local origins.** Add the three partner tools, `link_labels` and local `allowed_peers` to DevOps. Decide XS-O2 for local versus deployed URLs. Local `check_partner.mjs` in both forms for each peer.
  - Deps: XS-1. Tests: AC-xsi-2.1, 2.2 (local), 9.1. Evidence: `<date>-xs-4-link-local.txt`. Rows: DEC-3, DEC-9.
- [x] **(substitute, see 2026-12-27-integration-gate) XS-5. Integration harness and happy paths.** `tests/integration/` with scripted models: scenario 1, variant 1b, scenarios 2 and 3, call counts.
  - Deps: XS-2, XS-4. Tests: AC-xsi-1.3, 3.2, 4.1 to 4.5 (scripted), 6.1, 6.2. Evidence: `<date>-xs-5-integration.txt`.
- [x] **XS-6. Failure paths.** The five paths of design section 3, each asserting behavior and the visible record. Consent declined as well.
  - Deps: XS-5. Tests: AC-xsi-3.3, 5.1 to 5.6. Evidence: `<date>-xs-6-failures.txt`. Rows: S1, DEC-8.
- [x] **XS-7. Repo check for private channels.** Extend `tools/repo-checks.mjs` for `postMessage` and peer `data/` fetches.
  - Deps: MF-12. Tests: AC-xsi-2.4. Evidence: `<date>-xs-7-channels.txt`.
- [x] **XS-8. Deployed linking.** Deploy all four with the deployed origins. Run HT-1 to HT-10 on each and `check_partner.mjs` in both forms for each peer from the DevOps origin.
  - Deps: XS-6, 0a. Tests: AC-xsi-2.2, 2.3, 3.1. Evidence: `<date>-xs-8-deployed.txt`. Rows: DEC-2, U6.
- [ ] **XS-9. Live scenarios and measurements.** On the deployed mesh with BYOK: scenario 1, 1b, 2 and 3 live, then A-1, A-2, A-4, O-3, O-4, O-5 per design section 5. Update the open-item tables in `docs/architecture.md`, `docs/sequence-diagrams.md` and the contract.
  - Deps: XS-8, 0b. Tests: AC-xsi-4.1 to 4.5 (live), 7.1 to 7.5. Evidence: the files in design section 5, no key material.
- [x] **XS-10. Phase 5 gate.** Per-milestone checklist for all four sites, including item 5 (DevOps against each peer), and the gate report.
  - Deps: XS-1 to XS-9.

## Acceptance check for the spec as a whole

1. `node --test "tests/integration/*.test.mjs"` exits 0, saved.
2. Each of the five failure paths has a saved test run that shows the visible record.
3. Deployed `check_partner.mjs` exits 0 for all three peers in both forms, saved.
4. Every open item in R7 has a saved result, even if the result is "not possible".
