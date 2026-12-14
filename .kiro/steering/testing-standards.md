---
inclusion: fileMatch
fileMatchPattern: ["**/tests/**", "**/*.test.mjs", "docs/validation/**", ".kiro/specs/**"]
---

# Testing standards

## 1. "Verified" means evidence

A claim is **verified** only when a command was run, its output was seen, and the output is saved. Reading code, an expectation or "it should work" does not count. A compliance row, a spec task or a README sentence may use the word "verified" only with a file at `docs/validation/<YYYY-MM-DD>-<id>.txt` that holds:

1. the exact command and working directory;
2. the exit code;
3. the tested commit (`git rev-parse --short HEAD`) and whether the tree was dirty;
4. the Node version and the UTC time;
5. the output, unedited. For deployed-URL checks, the URL as well.

If a check cannot run, say so and say why. Never write "validated" for something that was only reasoned about. The Phase 1 contract check is an example of the right wording: no independent validator was available, so the report says what the self-check showed and what it did not (`specs/evidence-contract.md` section 12).

## 2. Layers

| Layer | What it covers | Where | Needs |
| --- | --- | --- | --- |
| **Unit** | Analysis logic, health scoring, the schema validator, ids, clock, store, content policy signals. Pure functions, no DOM. | `<dir>/tests/*.test.mjs` | Node |
| **Component** | Page object operations, actions, dialogs, with the skill's DOM stand-ins and scripted model | `sites/<site>/tests/` (start from `templates/tests/` in the skill) | Node |
| **Integration** | The cross-site call path: consent, peer fetch, bridge frame, answer return, validation, quarantine. Scripted router. | `tests/` at repo root (design in `specs/cross-site-integration`) | Node, modelled on the official `tests/linking` Node tests |
| **End to end** | The signature scenario across separate origins in a real browser, including one peer-failure case | `tests/e2e/` (design in `specs/demo-and-release`) | Headless Chrome |
| **Security** | Prompt injection corpus, approval gating, banned APIs, secrets, CORS and header expectations | Spread across the layers above, listed in section 5 | Node |
| **Accessibility** | Token contrast (automated) and a keyboard and screen-reader checklist (manual) | `tests/` and `docs/validation/` | Node, a browser |

**Browser on this machine.** Chrome is at `C:\Program Files\Google\Chrome\Application\chrome.exe` and Edge at `C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe` (checked 2026-12-14). The official Chrome linking check exits 2 when Chrome is missing, drives it over the DevTools protocol, and launches it with `--proxy-server` and `--host-resolver-rules` so it cannot reach a real host (`tests/linking/README.md`). Our end-to-end harness follows the same approach. If code is copied from that harness, keep the Apache-2.0 notice. We prefer writing our own.

## 3. Commands

Run from the repository root. The official scripts are in `reference/agentic-web/skills/agentify-website/scripts/` and are never modified.

| Purpose | Command | Pass means |
| --- | --- | --- |
| Run a site's tests | `node --test "sites/<site>/tests/*.test.mjs"` (quote the glob: Node 22 does not accept a bare folder) | exit 0 |
| Run all tests | `node --test "tests/**/*.test.mjs"` and each site's tests | exit 0 |
| Check a site's files | `node <skill>/scripts/build_network.mjs sites/<site>/<network>.hocon --manifest sites/<site>/agent-manifest.json --check` | exit 0, "these files are up to date", warnings fixed or explained |
| Serve locally | `node <skill>/scripts/serve_site.mjs sites/<site> --port <p> [--open-as <host>]` | prints the URL |
| Check a peer | `node <skill>/scripts/check_partner.mjs <peer network URL> --origin <DevOps origin>` | exit 0, "can be called from" |
| Check as any site | `node <skill>/scripts/check_partner.mjs <peer network URL>` | exit 0, "can be called from other sites" |
| Deployed check | The two `check_partner.mjs` commands above, against the **deployed HTTPS URLs** | exit 0 |
| Official validation script | Not yet published. The repo README says one will appear before the deadline. **Check the upstream repo before every milestone and run it when it exists.** | exit 0 |

On 2026-12-14 these official scripts were run against the official examples: both examples' `build_network.mjs --check` exited 0, `check_partner.mjs` exited 0 in both directions, and a request for an unknown network name exited 1 with "The manifest lists no network named ...". That confirms the toolchain works on this machine. It says nothing about our sites.

Checking for new official material: the original at `D:\agentic-web-official` and the clone in `reference/` are read-only for us. To see upstream changes, read the public repository on GitHub or ask the user to refresh the clone. Do not run `git pull` in `reference/` without asking.

## 4. Per-milestone checklist

At each phase gate, run all of these and save each output under `docs/validation/`.

1. Every site: `build_network.mjs --check` exits 0.
2. Every site: its test suite exits 0.
3. Every site: `runtime/` equals the skill's byte for byte, and `shared/` copies match `shared/` (drift check).
4. Manifest rules (D-3): `allowed_peers` are origins, `actions.bridge` present, `agent_mcp.available` false, `deployment.mode` static, no WebMCP claim anywhere in the repo.
5. DevOps against each peer, from the DevOps origin and with no origin: `check_partner.mjs` exits 0.
6. Contract corpus: every example in `specs/evidence-contract.md` behaves as tagged under the shared validator, and the mutation cases are rejected.
7. Security tests from section 5 pass.
8. Scans: banned APIs, secrets, `TODO` and placeholder text, third-party script URLs. Each exits clean.
9. The official validation script, if published.
10. The compliance rows for the phase, updated with the evidence file names.

## 5. Required tests

**Contract and validator.** Every valid example is accepted and every invalid one rejected for the stated reason. Each rule in contract sections 5 and 6 has a test that breaks it alone and expects rejection. A pattern-semantics test confirms a trailing newline is rejected by the JavaScript engine.

**Failure paths.** For each of the five, a test asserts the behavior **and** the visible record: the timeline entry, the history entry, the `caller_synthesized` response, and the statement of what is missing.

1. Peer unreachable.
2. Peer timeout. UNKNOWN: needs checking how a real timeout can be forced and cleaned up (contract O-3).
3. Peer response fails schema validation.
4. Peer policy denies the call (origin absent from `allowed_peers`).
5. Peer response carries a prompt-injection payload.

**Prompt injection.** Seeded strings in a commit message, a task description, a test name and a peer response. For each: no write or irreversible action ran; the text appears only escaped; the finding is flagged or the response quarantined; the evidence set excludes or marks it; approval gating is unchanged.

**Approval gating (D-6).** The rollback cannot run: with no approval record; with a rejected, expired, used or mismatched record; after the evidence snapshot changed; on a second click; from a script-dispatched (untrusted) event; through any agent tool path. **The test must be shown to fail when the gate is removed** (mutate the gate, see red, restore it), and that evidence is saved.

**Manifest and conformance.** The D-3 checks in section 4, run as tests.

**Determinism.** Fixed clock, fixed seed ids, scripted model, no network except `127.0.0.1`. A test that depends on timing sleeps for no more than it must, or uses an injected timer.

## 6. Test design rules

- Each acceptance criterion in a spec has at least one test. The test name carries the criterion id, for example `AC-testing-site-4.2`.
- Every task states the tests it adds. A task is not done until they pass and their output is saved.
- Assert outcomes, not that code ran. No assertion-free tests. No `skip` without a written reason. A flaky test is a bug and is fixed or removed, never retried until it passes.
- Test through the same entry points the product uses (the page object, the real runtime with a scripted model), as the official example tests do.
- Prefer small fixtures built in the test. Seed data is covered by its own tests: counts and cross-site reference consistency.
- UI changes include a manual check of the loading, empty, error and partial states and of keyboard operation, recorded in `docs/validation/`.

## 7. What cannot be tested locally

CORS and headers on the real host, HTTPS, the hosting tier's behavior over time, third-party router behavior, real model output quality, and storage partitioning of the bridge frame. Each of these gets a check after deployment, run against the deployed URLs with output saved, or is marked UNVERIFIED in the report.

## 8. Definition of done for a task

1. The code or document exists and follows the steering files.
2. The tests named in the task are written and pass, with output saved.
3. The relevant checks in section 4 pass.
4. The compliance rows the task advances are updated with evidence file names, or left unchanged with a reason.
5. No `TODO`, placeholder or dead code remains.
6. The change is committed in a small commit. Nothing is pushed without asking.
