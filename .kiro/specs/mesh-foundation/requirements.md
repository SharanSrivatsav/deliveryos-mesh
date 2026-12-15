# mesh-foundation: requirements

Phase 1 Pass 3. Written 2026-12-15 (UTC) on `1ab5072` plus the uncommitted Pass 3 Step 0 edits. Labels follow `docs/architecture.md` section 1. No code exists, so every behavior below is NOT TESTED. Each acceptance criterion has an id `AC-mesh-foundation-<n>.<m>`, and the test that checks it carries that id in its name (`.kiro/steering/testing-standards.md` section 6).

## Purpose and scope

The shared code and repository checks that every site depends on: the contract validator and content policy, small shared helpers, design tokens and the evidence card, the copy-and-drift tooling, the runtime byte check and the repository scans. It is built at the start of Phase 2, ahead of the testing-site tasks that need it (see `tasks.md`).

Out of scope: anything site-specific; the cross-site seed consistency test (`cross-site-integration`); the end-to-end harness (`demo-and-release`).

Compliance rows advanced: DEC-4, DEC-10, DEC-11, DEC-12, DEC-13, EV-1 to EV-3, S1, S3, P4, J3 (`docs/compliance-matrix.md`).

## Requirements

### R1. Runtime byte check (D-4)

As the entrant, I want each site's `runtime/` compared with the skill's, so that a patched copy cannot put Stage One at risk.

- AC-mesh-foundation-1.1. WHEN `tools/check-runtime.mjs` runs, THE tool SHALL compare every file under each `sites/*/runtime/` with `reference/agentic-web/skills/agentify-website/runtime/` byte for byte, and exit 1 naming each missing, extra or different file.
- AC-mesh-foundation-1.2. THE tool SHALL print the reference clone's HEAD commit it compared against.
- AC-mesh-foundation-1.3. WHEN a site folder has no `runtime/` yet, THE tool SHALL report it as "not copied" and exit 1 if that site is named on the command line. JUDGMENT: a site still holding only `.gitkeep` is skipped with a message when no site is named.
- AC-mesh-foundation-1.4. THE check SHALL require `runtime/LICENSE.txt` in every copy (Apache-2.0 attribution, D-4).

### R2. Repository scans

As the entrant, I want one command that fails on banned APIs, secrets, placeholders and forbidden files.

- AC-mesh-foundation-2.1. `tools/repo-checks.mjs` SHALL fail on any banned API from SEC-02 in `sites/**` and `shared/**`, excluding each `runtime/` folder (official code, covered by R1).
- AC-mesh-foundation-2.2. It SHALL fail on any secret shape from SEC-22 in tracked files and in the staged diff: `otk_`, `sk-or-`, `sk-`, `AIza`, `AQ.`, `ghp_`, `github_pat_`, plus `Bearer` followed by a long token and PEM private-key header lines. The pattern list lives in the tool, not in this file, so this file does not trip the scan.
- AC-mesh-foundation-2.3. It SHALL fail on `TODO`, `FIXME`, `lorem` and placeholder text in `sites/**` and `shared/**` (coding-conventions section 7).
- AC-mesh-foundation-2.4. It SHALL fail on any `*.py` file under `sites/` (TOOL-1 constraint 1).
- AC-mesh-foundation-2.5. It SHALL fail on any `<script src>` or `import` URL with an origin other than the page's own (SEC-21, SEC-28).
- AC-mesh-foundation-2.6. It SHALL fail when any site's `agent-manifest.json` breaks D-3: an `allowed_peers` entry that is not a scheme-host-port origin, a missing `actions.bridge` where `actions` exists, `agent_mcp.available` not `false`, or `deployment.mode` not `"static"`.
- AC-mesh-foundation-2.7. Each scan SHALL have a fixture test that plants one match and sees exit 1, and a clean fixture that sees exit 0.

### R3. Contract validator (D-10, SEC-04)

As DevOps page code, I want one function that accepts or rejects a peer's answer text with a precise reason.

- AC-mesh-foundation-3.1. `validateResponse(rawText, requestContext)` SHALL apply, in order, S-1 (byte limit before parsing), S-2 and S-3 (one JSON object, depth at most 6, no duplicate keys, no `__proto__`, `constructor` or `prototype` key), the schema, then S-5 to S-10 against the request context (`specs/evidence-contract.md` sections 5 and 6).
- AC-mesh-foundation-3.2. It SHALL return `{ ok: true, value }`, where `value` is a fresh field-by-field copy (S-4, SEC-06), or `{ ok: false, code, reason, path }` with `code` from the contract's `errors[].code` list.
- AC-mesh-foundation-3.3. Every tagged example in the contract SHALL behave as tagged: V1 to V4 and S1 accepted by the schema stage, I1 to I6 rejected on their tagged keyword.
- AC-mesh-foundation-3.4. The same single-defect mutations that TOOL-1 rejects SHALL be rejected, and the same valid variants accepted. The counts SHALL equal the Python tool's (45 and 7 at `docs/validation/2026-12-14-evidence-contract-jsonschema.txt`).
- AC-mesh-foundation-3.5. A value ending in a newline SHALL be rejected in every pattern-restricted field (pattern-semantics test, testing-standards section 5).
- AC-mesh-foundation-3.6. `validateRequest(rawText)` SHALL apply the request schema and the 2,048-byte limit.
- AC-mesh-foundation-3.7. Each rule S-1 to S-10 SHALL have a test that breaks only that rule and expects its code.

### R4. Content policy (S-11, SEC-09)

- AC-mesh-foundation-4.1. `checkContent(value)` SHALL inspect every free-text field and return the matched signal ids, using the four signal families in contract section 7.
- AC-mesh-foundation-4.2. A match SHALL make the validator return `injection_suspected`.
- AC-mesh-foundation-4.3. The seeded strings INJ-1 to INJ-4 (`docs/data-model.md` section 9), repeated inside a finding statement, SHALL each be flagged.
- AC-mesh-foundation-4.4. Each signal SHALL have a benign near-miss test that is not flagged, so the false-positive rate is visible. A miss proves nothing (SEC-08), and the module's header says so.

### R5. Quarantine record

- AC-mesh-foundation-5.1. `synthesizeResponse(request, code, message)` SHALL return a response with `authoredBy: "caller_synthesized"` and status `failed`, or `timeout` for code `timeout`, that passes the schema.
- AC-mesh-foundation-5.2. `clipRaw(text)` SHALL return at most 2,000 characters and mark that it clipped (data-model section 4.1). Display is by `textContent` only.

### R6. Shared helpers

- AC-mesh-foundation-6.1. `shared/errors.js` SHALL be the only list of error and limitation codes, equal to contract section 3.6. A test compares it with the schema's enums.
- AC-mesh-foundation-6.2. `Clock` SHALL default to the simulated now, Wednesday 2026-12-09 10:00 UTC, and accept an injected time. `formatDate` SHALL always include the weekday.
- AC-mesh-foundation-6.3. `Ids.mint(prefix)` SHALL produce ids that match the contract's `id`, `requestId` and `correlationId` patterns, from `crypto.getRandomValues`.
- AC-mesh-foundation-6.4. The logger SHALL keep a 500-entry ring buffer, cap each untrusted string, and redact the secret shapes of AC-2.2.
- AC-mesh-foundation-6.5. `Store` SHALL use keys `deliveryos.<siteId>.<store>`, write `schemaVersion`, treat loaded data as untrusted, fall back to the seed on any parse, version or shape failure, and clear all its keys on reset (SEC-05, SEC-29).

### R7. Design tokens, evidence card, charts (D-12)

- AC-mesh-foundation-7.1. `shared/ui/tokens.css` SHALL define the `--dm-` tokens in `.kiro/steering/ui-design-standards.md` section 1.
- AC-mesh-foundation-7.2. A test SHALL compute the contrast of every text and background token pair and fail below 4.5:1 for body text and 3:1 for large text and UI parts (WCAG 2.2 AA).
- AC-mesh-foundation-7.3. `renderEvidenceCard(doc, finding)` SHALL build DOM nodes and set text with `textContent` only. A test with the skill's DOM stand-ins checks that a finding containing markup appears as literal text.
- AC-mesh-foundation-7.4. Each finding label (VERIFIED_FACT, AGENT_FINDING, ASSUMPTION, PREDICTION) SHALL render with a distinct visible text label, never colour alone.

### R8. Shared copy and drift check (D-13)

- AC-mesh-foundation-8.1. `tools/sync-shared.mjs` SHALL copy `shared/` into each existing `sites/<site>/shared/`, adding a first-line header with the source path and the SHA-256 of the source.
- AC-mesh-foundation-8.2. `tools/sync-shared.mjs --check` SHALL exit 1 when any copy differs from its source or carries a stale hash.
- AC-mesh-foundation-8.3. The contract schema SHALL reach the browser as a generated module `shared/contract/schema.js`, produced from `specs/evidence-contract.schema.json`, and the check SHALL fail when the two differ. JUDGMENT: JSON cannot carry the header comment.

### R9. Contract v1.1.0 `metrics[]` (DH-1, ACCEPTED)

- AC-mesh-foundation-9.1. A new schema version SHALL add an optional `metrics[]` of `{metricId, numerator, denominator, unit, windowFrom, windowTo, evidenceRefs[]}` with integer `numerator` and `denominator` (`docs/delivery-health-model.md` section 6), and set `contractVersion` to `"1.1.0"` (contract section 9).
- AC-mesh-foundation-9.2. `tools/validate_contract.py` SHALL pass on the new version, with output saved. It requires Python and `jsonschema`; a skipped run is not evidence (TOOL-1).
- AC-mesh-foundation-9.3. If the health score is cut (the second scope cut, D-5 revised), R9 is dropped and the contract stays at v1.0.0.

### R10. Line endings

- AC-mesh-foundation-10.1. A `.gitattributes` file SHALL set LF for text files (coding-conventions section 1).
- AC-mesh-foundation-10.2. After a fresh checkout on this Windows machine, `build_network.mjs --check` on the Testing site SHALL still exit 0. UNVERIFIED until run.

## Non-functional requirements

- No shipped third-party dependency (SEC-28). Node scripts use `node:` built-ins only. Every module starts with `// @ts-check` (D-11).
- Modules aim for 300 lines or fewer (coding-conventions section 2). Pure functions for validation and policy, so tests need no DOM.
- Tests use no network and a fixed clock (testing-standards section 5, "Determinism").

## Open items

| ID | Item | Label |
| --- | --- | --- |
| MF-O1 | File name for the v1.1.0 schema. Contract section 9 does not fix it. Proposal: `specs/evidence-contract.v1.1.0.schema.json`. | UNDECIDED, entrant to confirm |
| MF-O2 | Whether the official runtime itself uses an API that SEC-02 bans. It is excluded from the scan either way, because it is not our code. | UNVERIFIED |
