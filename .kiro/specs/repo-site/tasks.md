# repo-site: tasks

Phase 4, after the Phase 3 gate is approved. Nothing here is started. Done means tests pass and output is saved under `docs/validation/`. Legend as in `mesh-foundation/tasks.md`.

- [ ] **RP-1. Scaffold and build.** As testing-site TS-1 for `sites/deliveryos-repo/`, network `deliveryos_repo`, agent `repository_analyst`. Re-check upstream for runtime changes first.
  - Deps: Phase 3 gate, MF-1, MF-2. Tests: AC-repo-site-1.1 to 1.5. Evidence: `<date>-rp-1-build.txt`. Rows: P1, U2, U3, DEC-4.
- [ ] **RP-2. Seed and indicator functions.** `data/seed.js` and `js/analysis/*.js` per design section 1. Seed test for counts, ids, weekdays, scenario records and INJ-1. Indicator tests with the scenario values in design section 5.
  - Deps: RP-1, MF-3. Tests: AC-repo-site-2.1 to 2.4, 3.1 to 3.3. Evidence: `<date>-rp-2-seed.txt`. Rows: DEC-7.
- [ ] **RP-3. Reads.** The four reads in design section 3 for the page and the bridge, `effect: "read"`, input checks in code, `callerOrigins` the DevOps origin.
  - Deps: RP-2. Tests: AC-repo-site-4.1 to 4.4. Evidence: `<date>-rp-3-reads.txt`. Rows: U6, DEC-3.
- [ ] **RP-4. Network and manifest.** Instructions with the Repo rules in design section 3, sample queries, capability ids. Scripted-model tests for tools, budget and the scenario 1 `causalClaim` result.
  - Deps: RP-3. Tests: AC-repo-site-5.1 to 5.4. Evidence: `<date>-rp-4-network.txt`. Rows: J3.
- [ ] **RP-5. Standalone page.** Views in design section 4. Manual state and keyboard checklist.
  - Deps: RP-4, MF-10, MF-11. Tests: AC-repo-site-6.1 to 6.6. Evidence: `<date>-rp-5-page.txt`. Rows: U4.
- [ ] **RP-6. Partner checks and deploy.** Local and deployed `check_partner.mjs` in both forms, HT-1 to HT-9.
  - Deps: RP-5, 0a. Tests: AC-repo-site-7.1, 7.2. Evidence: `<date>-rp-6-deploy.txt`. Rows: P2, DEC-2.
- [ ] **RP-7. Live-model measurement.** At least 10 contract requests on the deployed origin, validated, with `causalClaim` checked against the seed's known links.
  - Deps: RP-6, 0b, MF-6. Tests: AC-repo-site-7.3. Answers RP-O1. Evidence: `<date>-rp-7-live.txt`, no key material.
- [ ] **RP-8. README.** As testing-site TS-10, plus a statement that no real repository is connected.
  - Deps: RP-6. Rows: O2.

## Acceptance check for the spec as a whole

1. `node --test "sites/deliveryos-repo/tests/*.test.mjs"` exits 0, saved.
2. `build_network.mjs --check` and both `check_partner.mjs` forms exit 0 against the deployed URL, saved.
3. Every AC id in `requirements.md` appears in a test name or a saved manual checklist.
