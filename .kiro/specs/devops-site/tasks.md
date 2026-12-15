# devops-site: tasks

Phase 3, after the Phase 2 gate is approved. Nothing here is started. Done means tests pass and output is saved under `docs/validation/`. Legend as in `mesh-foundation/tasks.md`. Action and file names are from `design.md` and are proposals (JUDGMENT).

- [ ] **DV-1. Scaffold and build.** Same as testing-site TS-1 for `sites/deliveryos-devops/`, network `deliveryos_devops`, agent `incident_commander` with no tools yet. `allowed_peers` holds the three origins from H-3 and H-7.
  - Deps: Phase 2 gate, MF-1, MF-2. Tests: AC-devops-site-1.1 to 1.3. Evidence: `<date>-dv-1-build.txt`. Rows: P1, U2, U3, DEC-3, DEC-4.
- [ ] **DV-2. Seed.** Projects, runs, stages, deployments, roster copy, incidents `INC-0007` to `INC-0010`, INJ-3 log line. Seed test for counts, ids, weekdays and scenario records.
  - Deps: DV-1, MF-3. Tests: AC-devops-site-2.1 to 2.3. Evidence: `<date>-dv-2-seed.txt`. Rows: DEC-7.
- [ ] **DV-3. Incident manager and audit log.** State machine and append-only audit store.
  - Deps: DV-2, MF-9. Tests: AC-devops-site-3.1 to 3.3, 9.2. Evidence: `<date>-dv-3-incidents.txt`.
- [ ] **DV-4. Peer registry.** Fetch each peer's `agent-manifest.json`, read identity and capability ids (O-1 candidate), record status. Tested with local fixture manifests served on `127.0.0.1`.
  - Deps: DV-1. Tests: AC-devops-site-12.3 (data part). Evidence: `<date>-dv-4-registry.txt`.
- [ ] **DV-5. Composer, recorder, deadline, evidence store.** With stubs from `tests/stubs/`. Covers accept, each quarantine code, timeout and late.
  - Deps: DV-3, MF-6, MF-8. Tests: AC-devops-site-5.1 to 5.4, 6.1 to 6.3, 10.2, 14.1. Evidence: `<date>-dv-5-recorder.txt`. Rows: S1.
- [ ] **DV-6. Plan action and agent instructions.** `record_investigation_plan`, `list_peer_capabilities`, `get_incident`, `get_pipeline_run`. Scripted-model tests for scenario 1 and variant 1b plans, and a check that instructions contain no peer name.
  - Deps: DV-4, DV-5. Tests: AC-devops-site-4.1 to 4.4. Evidence: `<date>-dv-6-plan.txt`. Rows: U6.
- [ ] **DV-7. RCA builder.** From the evidence store only. Fixtures for full, partial and empty evidence.
  - Deps: DV-5. Tests: AC-devops-site-7.1 to 7.4, 1.4. Evidence: `<date>-dv-7-rca.txt`.
- [ ] **DV-8. Approval gate and simulated rollback.** Approval records, `approveAndRollback`, the irreversible action registration, the `site.js` dialog, `isTrusted` check. Then the mutation run: disable the check, see the gating tests fail, restore, see them pass. Save both runs.
  - Deps: DV-3, DV-7. Tests: AC-devops-site-8.1 to 8.6, 9.1, 9.3. Evidence: `<date>-dv-8-gate.txt` and `<date>-dv-8-gate-mutation.txt`. Rows: DEC-6, DEC-8.
- [ ] **DV-9. Health engine (second scope cut).** Per `docs/delivery-health-model.md` and its section 9 tests. Skip if cut, and remove the screen (AC-11.3).
  - Deps: DV-2, DV-7. Tests: AC-devops-site-11.1 to 11.3. Evidence: `<date>-dv-9-health.txt`.
- [ ] **DV-10. Screens and timeline.** The eight screens, timeline from records only, model prose apart. Manual state and keyboard checklist.
  - Deps: DV-3 to DV-9, MF-10, MF-11. Tests: AC-devops-site-10.1, 12.1 to 12.4. Evidence: `<date>-dv-10-ui.txt`. Rows: U4, P2.
- [ ] **DV-11. Settings and reset.** BYOK panel from the runtime, deadline and weights, Reset demo data.
  - Deps: DV-10. Tests: AC-devops-site-13.1 to 13.3. Evidence: `<date>-dv-11-settings.txt`. Rows: U5, T1.
- [ ] **DV-12. Stage One alone.** Deploy DevOps with every peer unreachable from it (peers not yet deployed or blocked by `--host-resolver-rules`). Run HT-1 to HT-10 and a BYOK investigation that ends `partial`. Run the official validation script if published.
  - Deps: DV-11, 0a, 0b. Tests: AC-devops-site-1.4, 14.2. Evidence: `<date>-dv-12-stage-one-alone.txt`. Rows: J1, DEC-1, U1.
- [ ] **DV-13. Phase 3 gate.** Per-milestone checklist for DevOps and the gate report.
  - Deps: DV-1 to DV-12.

## Acceptance check for the spec as a whole

1. `node --test "sites/deliveryos-devops/tests/*.test.mjs"` exits 0, saved.
2. The gate mutation run is saved and shows red then green.
3. DV-12 evidence shows Stage One requirements met with no peer reachable.
