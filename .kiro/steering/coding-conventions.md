---
inclusion: fileMatch
fileMatchPattern: ["sites/**/*.js", "sites/**/*.mjs", "shared/**", "tools/**", "**/tests/**"]
---

# Coding conventions

Applies to every JavaScript module in this repository except `runtime/`, generated files and seed data. `runtime/` is copied unmodified and is never edited here (`architecture-standards.md` section 3).

## 1. Language and tooling

The baseline is **plain HTML, CSS, JavaScript and JSON**. The official runtime, scripts, examples and their tests are plain ES modules that the browser loads directly, and `build_network.mjs` parses networks with the runtime's own parser. Anything that adds a compile step creates output the official `serve_site.mjs` and `build_network.mjs` never see. Every addition below needs a reason, and none adds a shipped dependency.

| Choice | Decision | Why |
| --- | --- | --- |
| Language | JavaScript, ES2022 modules (`<script type="module">`), no transpiling | Matches the runtime and every official example. Nothing to build or break. |
| Types | JSDoc annotations and `// @ts-check` on line 1 of every module. **No TypeScript** (D-11). | The editor's built-in checker gives type feedback with no compiler, no `tsconfig` and no generated files. Contract types are written once as JSDoc typedefs in `shared/`. |
| Node scripts | `.mjs`, Node 22 or newer, only `node:` built-in modules | The official scripts need only Node. Our checks run anywhere the official ones do. |
| Test runner | `node --test` | What the official tests use. Quote the glob (SKILL.md): `node --test "sites/<site>/tests/*.test.mjs"`. |
| Schema validation in the browser | A small hand-written validator for the keyword subset the contract uses (D-10) | A general library such as Ajv would add a dependency and a build step. The keyword list is fixed and tested against a conformance corpus made of the contract's examples. Revisit if the subset grows past the 27 keywords in `specs/evidence-contract.schema.json`. |
| Charts | Hand-written SVG helpers in `shared/ui/` (D-12) | No third-party scripts (SEC-21). A chart library is large, and our charts are few and simple. |
| Fonts | System font stack, no web fonts (D-12) | No external requests and no font licence to track. |
| CSS | Plain CSS with custom properties. No preprocessor, no framework. | Tokens are CSS variables that the runtime's `--ns-*` variables can read. |
| Bundler, framework, CDN, third-party script | **None** | Spec section 4 advises minimizing scripts on the origin that holds the BYOK key. Rules section 4 requires authorization for third-party code. |
| Dev dependency | Only with an entry in `docs/decisions.md`: name, version, licence, reason, alternative rejected | Keeps the licence and supply-chain record complete (SEC-28). |
| Contract check (dev-only) | `tools/validate_contract.py`, which needs Python and the `jsonschema` package, installed per developer with `python -m pip install --user jsonschema`. Never shipped, never imported by a site. | The only independent JSON Schema engine available offline. It found a real defect (a trailing-newline difference between regex engines) that a JavaScript-only check missed. It is the one exception to "Node scripts only" in `tools/`. Recorded in `docs/decisions.md` as TOOL-1. |
| Line endings | LF, enforced by a `.gitattributes` task in `mesh-foundation` | On this machine `git add` reported "LF will be replaced by CRLF". Generated files must match the build's output byte for byte, or `build_network.mjs --check` may report them stale. UNVERIFIED: whether CRLF breaks `--check`. Test early in Phase 2. |

## 2. Structure and size

- One responsibility per module. Group by domain (`js/incidents/`, `js/health/`), not by kind.
- **File size:** aim for 300 lines or fewer. Over 500 needs a split or a note in `docs/decisions.md`. Excluded: `runtime/`, generated files, seed data.
- **Function size:** aim for 40 lines or fewer, and one level of nesting where possible.
- The page script exports a single page object, `App.page`, with a state reader and one method per operation. The page's buttons and the assistant call the same methods (skill `site_actions.md`, "Prepare the site code first").
- A module is imported by the same URL everywhere. No `?v=` cache-busting, which would create a second copy with its own state.
- No hidden global state. Module-level mutable state is allowed only in the page object and the store.
- Pure functions for analysis, scoring and validation. They take data in and return data out, so tests need no DOM.

## 3. Naming

| Thing | Convention | Example |
| --- | --- | --- |
| Site directory | `deliveryos-<role>` | `deliveryos-testing` |
| File | kebab-case | `health-engine.js` |
| Class | PascalCase | `HealthEngine` |
| Function, variable | camelCase | `scoreProject` |
| Constant | UPPER_SNAKE_CASE | `MAX_RESPONSE_BYTES` |
| Network, agent | snake_case | `deliveryos_testing`, `quality_analyst` |
| Action | snake_case. Exposed to a model as `website_<action>`. | `get_test_failures` |
| CSS class and custom property | `dm-` and `--dm-` prefix, kebab-case. The runtime owns `ns-`. | `.dm-evidence-card`, `--dm-bg-surface` |
| Entity ids | The contract's patterns | `INC-0007`, `req_7Kd93mXa2Q` |
| Storage keys | `deliveryos.<siteId>.<store>` | `deliveryos.deliveryos-devops.audit` |

Follow the official examples' style where they are consistent: classes with static methods are fine, doc comments describe parameters and return values. Use JSDoc `@param` and `@returns` so `@ts-check` can use them.

## 4. Errors

- An operation refuses bad input by **returning** `{ ok: false, reason, field }` and changing nothing (skill `site_actions.md`). It throws only on an unexpected failure. The runtime reports any thrown error to the agent as outcome `unknown` ("may have happened, do not retry").
- Error codes are the contract's `errors[].code` list, defined once in `shared/errors.js`. Do not invent a second list.
- **No silent failures.** Never write an empty `catch`. Every `catch` does one of: handle and continue (and log), convert to a typed result, or rethrow with context. A failure visible to the user shows in the UI.
- Register `unhandledrejection` and `error` handlers that log and show a visible banner. The page must keep working when the assistant fails to boot (skill `SKILL.md`, step 6).
- Fail closed (spec section 5): if validation, resolution or authorization cannot be completed, the operation does not begin or continue, and it never reports success.
- User-facing text is plain English: what happened, what is affected, what to do.

## 5. Logging

- One `Logger` in `shared/`. Each entry is `{ ts, level, siteId, event, correlationId?, requestId?, detail? }`. Levels: `debug`, `info`, `warn`, `error`.
- Entries go to an in-memory ring buffer of 500 and to the console. A "Developer log" view reads the buffer.
- **Never log** keys, tokens, `Authorization` values or full untrusted payloads. Cap strings at 300 characters. Escape on display (SEC-30).
- The **audit log is a product feature**, not a debug log. It is persisted and append-only. It records approvals, rejections, escalations, executions and every cross-site call. It has its own store and is never mixed with debug entries.

## 6. Time, ids, randomness

- A single `Clock` module is the only place that reads the time. Tests set a fixed clock. The official examples do the same with `Calendar.today()`.
- All timestamps are UTC ISO 8601 with a trailing `Z`. Convert for display only.
- `Ids.mint(prefix)` uses `crypto.getRandomValues`. Seed data uses fixed, hand-assigned ids so cross-site references stay consistent.
- Dates handed to a model carry the weekday and the machine form, because the model has no clock (skill `site_actions.md`).

## 7. Comments and placeholders

- Exported functions and classes carry a doc comment. Comments explain why, not what.
- **No `TODO`, `FIXME`, `XXX`, "lorem ipsum" or placeholder text on `main`.** The official build already fails networks that contain `TODO` or `<...>` markers. A hook to scan the rest is part of the Phase 1 hook proposal (deliverable E, not yet written).
- No commented-out code.

## 8. Git

- Conventional prefixes, as in the history so far: `feat`, `fix`, `docs`, `test`, `chore`, `refactor`. One logical change per commit.
- Do not commit generated files separately from the source that produced them.
- **Never push without asking.** Never commit secrets (SEC-22).
- Do not commit anything under `reference/`.
