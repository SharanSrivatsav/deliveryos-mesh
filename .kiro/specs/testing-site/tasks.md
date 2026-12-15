# testing-site: tasks

Phase 2. Nothing here is started. A task is done only when its tests pass and the output is saved under `docs/validation/` with the header from testing-standards section 1. Commits happen only when the entrant says so. Legend as in `mesh-foundation/tasks.md`.

## Gates (Friday 2026-12-18)

- [ ] **0a. SPIKE-1: Cloudflare Pages versus Workers Static Assets.** Owner: the entrant, who first creates a personal Cloudflare account with two-factor sign-in. Steps: `docs/hosting-plan.md` section 8.1. The assistant prepares the spike folder and the curl and fetch commands. The entrant deploys.
  - Output: `docs/validation/2026-12-18-spike-1.txt`. Then H-7 is decided and recorded in `docs/decisions.md`.
  - Blocks: TS-6 and everything after it. Does not block TS-1 to TS-5.
- [ ] **0b. BYOK-1: BYOK from a static site with at least two providers.** Owner: the entrant, who picks the providers and holds the keys. Steps: `docs/inference-plan.md` section 4.1, on the SPIKE-1 origins.
  - Output: `docs/validation/2026-12-18-byok-1.txt`, with no key, key prefix or key-field image.
  - Blocks: TS-7. If every provider fails, D-5 goes back to the entrant.

## Build tasks

- [ ] **TS-1. Scaffold the bundle and prove the official build on it.** Copy the skill's templates named in `design.md` section 1 into `sites/deliveryos-testing/`. Copy `runtime/` unmodified from the current checkout, after re-checking upstream for runtime changes (STATUS, "Current runtime only"). Rename the template network to `deliveryos_testing` with a minimal `quality_analyst` that has no tools yet. Remove the `cruse` block. Run the build, then `--check`. For line endings, record `git ls-files --eol` for the generated files and confirm `--check` exits 0. The fresh-checkout part of AC-mesh-foundation-10.2 runs after the entrant's first commit of the bundle, in a temporary clone.
  - Deps: MF-1, MF-2. Tests: AC-testing-site-1.1 to 1.3, 1.5; AC-mesh-foundation-10.2. Answers TS-O1.
  - Evidence: `<date>-ts-1-build.txt` (build output, `--check` output, `check-runtime` output, clone HEAD, `--eol` listing). Rows: P1, U2, U3, DEC-4.
- [ ] **TS-2. Seed data and analysis functions.** Write `data/seed.js` with the records in requirements R2, and `js/analysis/*.js` per design section 2. Seed test: counts, id patterns, stored weekdays, the scenario records, INJ-4 present. Analysis tests: each function on small fixtures built in the test, plus the scenario values (`invoice_totals_rounding` recurring, `pdf_render_timeout` flaky, `batch_send_respects_quiet_hours` failed 3 of 4).
  - Deps: MF-3. Tests: AC-testing-site-2.1 to 2.4, 3.1 to 3.3. Evidence: `<date>-ts-2-seed.txt`. Rows: DEC-7.
- [ ] **TS-3. Reads for the page and for callers.** Re-read the skill's `references/site_actions.md` and `linking.md` ("Site tools") for `availability` and `callerOrigins`. Register the four reads in design section 3 in `site-actions.js` and `bridge/bridge-actions.js`, all `effect: "read"`, with input checks in code. `callerOrigins` uses the local DevOps origin `http://127.0.0.1:8101` until H-7 fixes the real one.
  - Deps: TS-2. Tests: AC-testing-site-4.1 to 4.4, through the runtime with the template's stand-ins. Evidence: `<date>-ts-3-reads.txt`. Rows: U6, DEC-3.
- [ ] **TS-4. Network, manifest and sample queries.** Write the full `quality_analyst` instructions (design section 4), tools, `link_labels` none, 4 to 6 sample queries including one decline, capability ids in `networks[].tags`. Rebuild. Manifest test for D-3. Scripted-model test for tools and call budget.
  - Deps: TS-3. Tests: AC-testing-site-1.4, 5.1, 5.2, 5.4, 5.5. Answers TS-O2. Evidence: `<date>-ts-4-network.txt`. Rows: U2, J3, DEC-3.
- [ ] **TS-5. Standalone page.** Views in design section 5, built with `shared/ui/` and `textContent` only. Manual check of loading, empty, error and partial states and of keyboard use, recorded.
  - Deps: TS-4, MF-10, MF-11. Tests: AC-testing-site-2.5, 6.1 to 6.3, 6.5, 6.6. Evidence: `<date>-ts-5-page.txt` and the manual checklist. Rows: U4, P2.
- [ ] **TS-6. Partner checks and early deploy (H-5).** `check_partner.mjs` locally in both forms. Then deploy Testing to the product H-7 chose and run HT-1 to HT-9 and the deployed `check_partner.mjs` in both forms. Set `callerOrigins` to the real DevOps origin from H-3.
  - Deps: 0a, TS-5. Tests: AC-testing-site-7.1, 7.2. Evidence: `<date>-ts-6-deploy.txt`. Rows: P2, U1 (for the peer), DEC-2.
- [ ] **TS-7. Measure O-2 with a live model.** On the deployed origin, send at least 10 contract requests built from the contract's example requests through the Testing page's assistant. Run each answer through the shared validator. Record pass counts per failure code, model and provider, with no key material.
  - Deps: 0b, TS-6, MF-6. Tests: AC-testing-site-5.3, 7.3. Evidence: `<date>-ts-7-o2.txt`. Updates contract open item O-2.
- [ ] **TS-8. Act on O-2.** If fewer than all answers pass, tighten the response instructions or split the agent (design section 4), and re-run TS-7. Record the choice in `docs/decisions.md`.
  - Deps: TS-7. Tests: re-run of AC-testing-site-5.3.
- [ ] **TS-9. Requests served and storage partitioning.** On the deployed origins, check whether the bridge frame's storage is visible to the Testing page. Build the view to the result.
  - Deps: TS-6. Tests: AC-testing-site-6.4. Answers TS-O3. Evidence: `<date>-ts-9-partition.txt`.
- [ ] **TS-10. README.** Run, build, host and attribution, plus the honest limits (simulated data, no writes, model output unverified).
  - Deps: TS-6. Tests: AC-testing-site-1.5. Rows: O2.
- [ ] **TS-11. Phase 2 gate.** Run testing-standards section 4 items 1 to 4, 6, 8 and 9 for Testing, and write the Phase 2 gate report with the compliance rows and evidence.
  - Deps: TS-1 to TS-10. Evidence: `<date>-phase2-gate.txt`.

## Acceptance check for the spec as a whole

1. `node --test "sites/deliveryos-testing/tests/*.test.mjs"` exits 0, saved.
2. `build_network.mjs --check` and both `check_partner.mjs` forms exit 0 against the deployed URL, saved.
3. Every AC id in `requirements.md` appears in a test name or in a saved manual checklist.
