# mesh-foundation: tasks

Phase 2 work, started only after the entrant approves the Phase 1 gate. Each task is small and independently checkable. A task is done only when its tests pass and the output is saved under `docs/validation/` with the header from testing-standards section 1. Nothing here is started. Commits happen only when the entrant says so.

Legend: **Deps** are task ids that must be done first. **Tests** names the AC ids covered. **Evidence** is the file to save. **Rows** are compliance-matrix rows advanced.

- [ ] **MF-1. Runtime byte check.** Write `tools/check-runtime.mjs` (design section 7) and `tests/foundation/check-runtime.test.mjs`, with temporary fixture folders for an equal copy, a changed byte, a missing file, an extra file and a missing `LICENSE.txt`.
  - Deps: none. Tests: AC-mesh-foundation-1.1 to 1.4. Evidence: `<date>-mf-1-check-runtime.txt`. Rows: DEC-4.
- [ ] **MF-2. Line endings.** Add `.gitattributes` with LF for text. Record `git ls-files --eol` before and after.
  - Deps: none. Tests: AC-mesh-foundation-10.1. AC-10.2 is checked in testing-site TS-1. Evidence: `<date>-mf-2-eol.txt`.
- [ ] **MF-3. Clock, ids, errors, logger.** `shared/clock.js`, `ids.js`, `errors.js`, `logger.js` with unit tests. `errors.js` is compared with the schema's enums.
  - Deps: none. Tests: AC-mesh-foundation-6.1 to 6.4. Evidence: `<date>-mf-3-helpers.txt`. Rows: DEC-11.
- [ ] **MF-4. Strict JSON scanner.** `shared/safe-json.js`: depth, duplicate keys, banned keys. Tests include nested duplicates, a key that is an escaped form of `__proto__`, and depth 6 against depth 7.
  - Deps: none. Tests: part of AC-mesh-foundation-3.1. Evidence: `<date>-mf-4-safe-json.txt`. Rows: SEC-06 (security requirement; no matrix row).
- [ ] **MF-5. Keyword evaluator and generated schema module.** `shared/contract/keywords.js`, and generation of `shared/contract/schema.js` from the JSON schema. The evaluator throws on an unknown keyword.
  - Deps: MF-4. Tests: AC-mesh-foundation-3.3, 3.5, 8.3. Evidence: `<date>-mf-5-keywords.txt`. Rows: DEC-10, EV-1.
- [ ] **MF-6. Validator rules S-1 to S-10.** `shared/contract/validator.js` per design section 2, with one breaking test per rule and the request validator.
  - Deps: MF-3, MF-5. Tests: AC-mesh-foundation-3.1, 3.2, 3.6, 3.7. Evidence: `<date>-mf-6-validator.txt`. Rows: DEC-10.
- [ ] **MF-7. Cross-engine corpus.** Decide MF-O3 with the entrant. Then compare the JavaScript validator with TOOL-1 on the same examples, mutations and variants. Re-run `python tools/validate_contract.py` and save its output if the tool changed.
  - Deps: MF-6. Tests: AC-mesh-foundation-3.3, 3.4. Evidence: `<date>-mf-7-corpus.txt`. Rows: EV-2, EV-3.
- [ ] **MF-8. Content policy and quarantine.** `content-policy.js` and `synthesize.js`. INJ-1 to INJ-4 strings are written into the test as fixtures, because the seed files do not exist yet. When the seeds exist, the test reads them instead.
  - Deps: MF-6. Tests: AC-mesh-foundation-4.1 to 4.4, 5.1, 5.2. Evidence: `<date>-mf-8-policy.txt`. Rows: S1.
- [ ] **MF-9. Store.** `shared/store.js` with an in-memory `Storage` stand-in in tests: round trip, wrong version, corrupt JSON, banned key, wrong shape, reset.
  - Deps: MF-3, MF-4. Tests: AC-mesh-foundation-6.5. Evidence: `<date>-mf-9-store.txt`.
- [ ] **MF-10. Tokens, evidence card, SVG helpers.** `shared/ui/`. Contrast test over token pairs. Evidence-card test with the skill's DOM stand-ins, copied into `tests/foundation/stubs/` with their Apache-2.0 notice kept.
  - Deps: MF-3. Tests: AC-mesh-foundation-7.1 to 7.4. Evidence: `<date>-mf-10-ui.txt`. Rows: DEC-12.
- [ ] **MF-11. Sync and drift check.** `tools/sync-shared.mjs` and its `--check` mode, tested on temporary site folders.
  - Deps: MF-5. Tests: AC-mesh-foundation-8.1 to 8.3. Evidence: `<date>-mf-11-sync.txt`. Rows: DEC-13.
- [ ] **MF-12. Repository scans.** `tools/repo-checks.mjs` per design section 8, with temporary fixtures that plant each match.
  - Deps: none. Tests: AC-mesh-foundation-2.1 to 2.7. Evidence: `<date>-mf-12-repo-checks.txt`. Rows: S1, S3, P4, J3, DEC-3.
- [ ] **MF-13. Contract v1.1.0 `metrics[]` (DH-1).** Decide MF-O1 with the entrant. Write the new schema version and examples, re-run TOOL-1, regenerate `schema.js`. Skip this task if the health score is cut (second scope cut).
  - Deps: MF-7. Tests: AC-mesh-foundation-9.1 to 9.3. Evidence: `<date>-mf-13-contract-1.1.0.txt` and the TOOL-1 output.

## Ordering

MF-1, MF-2, MF-3 and MF-12 have no dependencies and come first, because testing-site TS-1 needs MF-1 and MF-2, and TS-2 needs MF-3. The validator chain MF-4 to MF-8 must be done before any site validates a response, which first happens in `cross-site-integration`.

## Acceptance check for the spec as a whole

1. `node --test "tests/foundation/*.test.mjs"` exits 0, with output saved.
2. `node tools/check-runtime.mjs`, `node tools/sync-shared.mjs --check` and `node tools/repo-checks.mjs` each exit 0 on the repository, with output saved.
3. Every AC id in `requirements.md` appears in at least one test name. A one-line `Select-String` count is saved with the evidence.
4. Compliance rows named above are updated with the evidence file names, in the same commit as the evidence.
