# mesh-foundation: design

Phase 1 Pass 3, 2026-12-15 (UTC). Labels follow `docs/architecture.md` section 1. Every statement about our code is NOT TESTED, because no code exists. Requirements: `requirements.md` in this folder.

## 1. Layout

```
shared/                         source of truth, copied into each site (D-13)
  errors.js                     error and limitation codes (contract section 3.6)
  clock.js  ids.js  logger.js   time, ids, ring-buffer logger
  safe-json.js                  strict scanner: depth, duplicate keys, banned keys
  store.js                      namespaced, versioned browser storage
  contract/
    schema.js                   GENERATED from specs/evidence-contract.schema.json
    keywords.js                 evaluator for the schema's keyword subset (D-10)
    validator.js                validateRequest, validateResponse (S-1 to S-10)
    content-policy.js           checkContent (S-11)
    synthesize.js               synthesizeResponse, clipRaw
  ui/
    tokens.css                  --dm- design tokens
    evidence-card.js            DOM construction only
    svg-chart.js                hand-written SVG helpers (D-12)
tools/
  check-runtime.mjs  repo-checks.mjs  sync-shared.mjs
tests/foundation/*.test.mjs     unit tests for shared/ and tools/
```

JUDGMENT: tests for `shared/` live at the repository root under `tests/foundation/`, because `shared/` is not a site. Each site's copy is covered by the drift check, not by re-running these tests.

## 2. Validator pipeline

`validateResponse(rawText, ctx)` runs these stages in order and stops at the first failure. `ctx` holds the request object, the contacted peer origin, the origin-to-site map, the peer's published capability ids, the caller's clock and the measured wait.

| Stage | Rule | Code on failure | Source |
| --- | --- | --- | --- |
| 1 | UTF-8 byte length at most 16,384 | `schema_invalid` | S-1 |
| 2 | Trimmed text is one JSON object | `schema_invalid` | S-2 |
| 3 | `safe-json.js` scan: depth at most 6, no duplicate keys, no `__proto__`, `constructor` or `prototype` key | `schema_invalid` | S-3, SEC-06 |
| 4 | `JSON.parse`, then a field-by-field copy into fresh objects | n/a | S-4 |
| 5 | Schema evaluation with `keywords.js` | `schema_invalid` | contract section 5 |
| 6 | Ids equal the request's | `identity_mismatch` | S-5 |
| 7 | `responder.siteId` equals the site mapped from the contacted origin, and the capability prefix matches | `identity_mismatch` | S-6 |
| 8 | Capability is in the peer's published list | `unsupported_capability` | S-7, open item O-1 |
| 9 | Finding ids unique, `basedOnFindingIds` resolve | `schema_invalid` | S-8 |
| 10 | Timestamp and `durationMs` bounds | `schema_invalid` | S-9 |
| 11 | `truncation.fields[].path` exists | `schema_invalid` | S-10 |
| 12 | Content policy over every free-text field | `injection_suspected` | S-11 |

Why a scanner before `JSON.parse`: `JSON.parse` silently keeps the last of two duplicate keys, so S-3 cannot be checked after parsing (JUDGMENT, standard ECMAScript behavior). The scanner only tokenizes and counts. It builds nothing, and `JSON.parse` still produces the value.

Stage 8 depends on O-1, which `cross-site-integration` decides. Until then the stage takes the capability list as an input and is tested with fixtures.

Result type, written once as a JSDoc typedef:

```js
/** @typedef {{ok: true, value: object} | {ok: false, code: string, reason: string, path: string}} ValidationResult */
```

## 3. Keyword evaluator (D-10)

`keywords.js` implements only the keywords the schema uses: 27 of them, listed in `docs/validation/2026-12-14-evidence-contract-jsonschema.txt` (EV-1). An unknown keyword in the schema makes the evaluator throw at load, so a schema change cannot be silently ignored. Every pattern is compiled once without flags. All patterns end in `$(?!\n)` (contract section 5).

## 4. Conformance corpus

| Source | Used by | Label |
| --- | --- | --- |
| Tagged examples in `specs/evidence-contract.md` section 8 | `tools/validate_contract.py` today; the JavaScript conformance test next | SOURCED (EV-2) |
| 45 mutations and 7 valid variants | Generated inside the Python tool | SOURCED (EV-3) |

JUDGMENT: to compare the two engines on identical cases, the Python tool gains an option to write its mutation list to `tests/foundation/fixtures/contract-mutations.json`. The JavaScript test reads that file and the Markdown examples. Editing the Python tool changes its recorded hash, so the evidence file is re-run and re-saved. The tool's docstring note about `docs/decisions.md` can then be corrected. If the entrant prefers not to touch the tool, the JavaScript test builds its own mutation list and the comparison is by count only. UNDECIDED (open item MF-O3).

## 5. Content policy

Four signal families from contract section 7: override instructions ("ignore previous instructions" and close variants), impersonation of a system or tool message, requests to call a named tool or approve, mark resolved, roll back or escalate, and links with a `javascript:` or `data:` scheme. Matching is case-insensitive on a normalized copy (whitespace collapsed, common homoglyphs folded). The list is small on purpose. Its tests are the seeded cases INJ-1 to INJ-4 plus near-misses such as "ignore the flaky test in run 3". Detection is a heuristic. Containment is the defense (SEC-08).

## 6. Store

| Behavior | Detail |
| --- | --- |
| Key | `deliveryos.<siteId>.<store>` |
| Envelope | `{ schemaVersion, savedAt, data }` |
| Load | Parse with `safe-json.js`, check the version, validate the shape with a per-store function, copy field by field. Any failure returns the seed and logs a warning visible in the Developer view. |
| Reset | Removes every key under the site's prefix. It never touches the runtime's keys (`docs/data-model.md` section 10). |
| Backend | `localStorage`. JUDGMENT: the stores are small, and it is synchronous. IndexedDB only if a store passes about 1 MB. |

## 7. Copy tooling

`sync-shared.mjs` writes, as line 1 of each copied `.js` and `.css` file:

```
/* copied from shared/<path> sha256:<hex> by tools/sync-shared.mjs. Do not edit; edit the source. */
```

`--check` recomputes the source hash and compares the copy byte for byte after the header. Exit codes for all three tools: 0 clean, 1 a finding, 2 a usage or environment error such as a missing reference clone. JUDGMENT, matching the official Chrome check's use of exit 2 for a missing browser (testing-standards section 2).

## 8. Repository scans

| Scan | Scope | Pattern basis |
| --- | --- | --- |
| Banned APIs | `sites/**`, `shared/**`, excluding `runtime/` | SEC-02 list, matched as tokens, for example `.innerHTML`, `insertAdjacentHTML(`, `eval(`, `new Function(`, `javascript:` |
| Secrets | All tracked files, and `git diff --cached` when `--staged` is passed | SEC-22 prefixes, with a minimum length after the prefix so prose that names a prefix does not match |
| Placeholders | `sites/**`, `shared/**` | `TODO`, `FIXME`, `XXX`, `lorem`, `placeholder` as visible copy |
| Python under sites | `sites/**/*.py` | TOOL-1 |
| Third-party script | HTML `src`, JS `import` | Any absolute URL |
| Manifest D-3 | `sites/*/agent-manifest.json` | D-3 field rules |

Fixtures for scan tests are created in a temporary folder at test time, so the repository never holds a planted secret or `TODO`.

## 9. Evidence card

`renderEvidenceCard(doc, finding, opts)` returns an element. It shows the label as text and a badge, the statement, confidence, evidence references as links built only from known origins and entity ids (SEC-03), and a "model-written, unverified" marker when `opts.modelProse` is set. It accepts a `doc` argument so the skill's DOM stand-ins can test it (`templates/tests/stub_document.mjs`, SOURCED: listed in the skill's `templates/tests/`).

## 10. Risks

| Risk | Mitigation |
| --- | --- |
| The hand-written evaluator disagrees with a real engine | Corpus shared with TOOL-1 (section 4). EV-3 already caught one cross-engine defect. |
| The content policy flags honest text, for example a test named "ignore_cache" | Near-miss tests. Quarantine is visible, never silent, and names the signal. |
| The generated `schema.js` drifts from the JSON | The `--check` mode compares them (AC-mesh-foundation-8.3). |
