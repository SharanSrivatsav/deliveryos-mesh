# tasks-site: tasks

Phase 4, alongside `repo-site`, after the Phase 3 gate is approved. Nothing here is started. Done means tests pass and output is saved under `docs/validation/`. Legend as in `mesh-foundation/tasks.md`.

- [ ] **TK-1. Scaffold and build.** As testing-site TS-1 for `sites/deliveryos-tasks/`, network `deliveryos_tasks`, agent `task_analyst`. Re-check upstream for runtime changes first.
  - Deps: Phase 3 gate, MF-1, MF-2. Tests: AC-tasks-site-1.1 to 1.5. Evidence: `<date>-tk-1-build.txt`. Rows: P1, U2, U3, DEC-4.
- [ ] **TK-2. Seed and analysis functions.** `data/seed.js` and the functions in design section 1. Seed test for counts, members, scenario records, INJ-2 and the six load ratio targets.
  - Deps: TK-1, MF-3. Tests: AC-tasks-site-2.1 to 2.6, 3.1 to 3.4. Evidence: `<date>-tk-2-seed.txt`. Rows: DEC-7.
- [ ] **TK-3. Reads.** The four reads in design section 2 for the page and the bridge, ids and roles only.
  - Deps: TK-2. Tests: AC-tasks-site-4.1 to 4.5. Evidence: `<date>-tk-3-reads.txt`. Rows: U6, DEC-3.
- [ ] **TK-4. Network and manifest.** Instructions with the Tasks rules in design section 3, sample queries, capability ids. Scripted-model tests for tools, budget and scenario 2.
  - Deps: TK-3. Tests: AC-tasks-site-5.1 to 5.5. Evidence: `<date>-tk-4-network.txt`. Rows: J3.
- [ ] **TK-5. Standalone page.** Views in design section 4, workload shown with the full calculation. Manual state and keyboard checklist.
  - Deps: TK-4, MF-10, MF-11. Tests: AC-tasks-site-6.1 to 6.6. Evidence: `<date>-tk-5-page.txt`. Rows: U4.
- [ ] **TK-6. Partner checks and deploy.** Local and deployed `check_partner.mjs` in both forms, HT-1 to HT-9.
  - Deps: TK-5, 0a. Tests: AC-tasks-site-7.1, 7.2. Evidence: `<date>-tk-6-deploy.txt`. Rows: P2, DEC-2.
- [ ] **TK-7. Live-model measurement.** At least 10 contract requests on the deployed origin, validated, with every workload figure compared with the code's value.
  - Deps: TK-6, 0b, MF-6. Tests: AC-tasks-site-7.3. Answers TK-O1. Evidence: `<date>-tk-7-live.txt`, no key material.
- [ ] **TK-8. README.** As testing-site TS-10, plus the workload formula and the statement that no individual performance is inferred.
  - Deps: TK-6. Rows: O2.
- [ ] **TK-9. Phase 4 gate.** Per-milestone checklist for Repo and Tasks, and the gate report.
  - Deps: RP-1 to RP-8, TK-1 to TK-8.

## Acceptance check for the spec as a whole

1. `node --test "sites/deliveryos-tasks/tests/*.test.mjs"` exits 0, saved.
2. `build_network.mjs --check` and both `check_partner.mjs` forms exit 0 against the deployed URL, saved.
3. Every AC id in `requirements.md` appears in a test name or a saved manual checklist.
