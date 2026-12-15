# Hooks proposal

Phase 1 Pass 3, deliverable E. Written 2026-12-15 (UTC). **Proposals only. No hook is installed, and no file exists under `.kiro/hooks/`.** Each hook is installed only after the entrant approves it and after the tool it runs exists. Labels follow `docs/architecture.md` section 1.

## 1. Principles

- A hook runs an existing check. It never contains logic of its own, so the same check runs by hand, in a hook and at a phase gate (testing-standards section 4).
- A hook never edits, stages, commits or pushes. It reports.
- A hook that needs a missing tool or interpreter says so and stops. A skipped run is not evidence (TOOL-1 constraint 3).
- Hook output is not evidence by itself. Evidence is a saved file with the header from testing-standards section 1.
- Kiro hook event names and the file format are UNVERIFIED here. They are checked in Kiro's hook interface when a hook is created. The trigger column uses plain descriptions.

## 2. Proposed hooks

| ID | Trigger | Runs | Why | Needs | Value |
| --- | --- | --- | --- | --- | --- |
| HK-1 | Before each `git commit` (git `pre-commit` hook, see section 3) | `node tools/repo-checks.mjs --secrets --staged` | SEC-22 requires a scan of the staged diff before each commit | MF-12 | High |
| HK-2 | Save of `sites/**/*.js`, `sites/**/*.html`, `shared/**` | `node tools/repo-checks.mjs --banned-apis` | SEC-02 | MF-12 | High |
| HK-3 | Save of `sites/**`, `shared/**` | `node tools/repo-checks.mjs --placeholders` | No TODO, stub or placeholder text (coding-conventions section 7; master prompt section 15) | MF-12 | Medium |
| HK-4 | Creation of any file under `sites/` | `node tools/repo-checks.mjs --no-python` | TOOL-1 constraint 1 | MF-12 | Low cost, rare event |
| HK-5 | Save of `sites/*/*.hocon` or `sites/*/agent-manifest.json` | `node <skill>/scripts/build_network.mjs <hocon> --manifest <manifest> --check` for that site | Generated files must match their source (architecture-standards section 2) | official script | High |
| HK-6 | Any change under `sites/*/runtime/` | `node tools/check-runtime.mjs <site>` | D-4: the runtime is never patched | MF-1 | High |
| HK-7 | Save under `shared/` or `sites/*/shared/` | `node tools/sync-shared.mjs --check` | D-13 drift check | MF-11 | Medium |
| HK-8 | Save of `specs/evidence-contract*` | `python tools/validate_contract.py`, then `node --test "tests/foundation/contract*.test.mjs"` | EV-1 to EV-3 stay true after any contract edit | TOOL-1, MF-7 | High |
| HK-9 | Save of `sites/*/agent-manifest.json` | `node tools/repo-checks.mjs --manifest` | D-3 field rules | MF-12 | Medium (HK-5 runs too) |
| HK-10 | Save of `docs/STATUS.md` | Count lines and warn at 120 or more | The project rule keeps STATUS under 120 lines | none | Low cost |
| HK-11 | Save under `sites/<site>/js/`, `site-actions.js` or `bridge/` | `node --test "sites/<site>/tests/*.test.mjs"` | Fast feedback on the site being edited | site tests | Medium; may be slow on DevOps |
| HK-12 | Edit of a generated file: `*.network.json`, `agent-mcp.json`, `.well-known/*.json`, `bridge/action-bridge.html`, `bridge/agent-manifest.json` | Warn: "generated file, edit the `.hocon` or manifest and rebuild" | Generated files are never hand-edited (architecture-standards section 2) | none | Medium |
| HK-13 | Agent stop | Print `git status -sb` and a reminder: do not commit or push unless told | Project rule in `project-state.md` | none | Low; may be noisy |

`<skill>` is `reference/agentic-web/skills/agentify-website`.

## 3. HK-1 is a git hook, not a Kiro hook

SEC-22 asks for a scan "before each commit". A Kiro hook fires on editor or agent events, not on `git commit` run in a terminal. JUDGMENT: the reliable place is git's own `pre-commit` hook. Git does not track `.git/hooks/`, so the proposal is:

1. Keep the script in the repository at `tools/git-hooks/pre-commit`.
2. The entrant installs it once with `git config core.hooksPath tools/git-hooks`. That is a local setting and changes nothing for other clones.
3. The script runs HK-1 and exits non-zero on a match, which stops the commit.

Until it is installed, the assistant keeps running the secret scan by hand before each commit, as it has since Pass 1.

## 4. Not proposed

| Idea | Why not |
| --- | --- |
| Auto-format or auto-fix on save | A hook that edits files can change generated output or seed data unseen |
| Auto-commit or auto-push | Forbidden by the project rules |
| Run every site's tests on every save | Too slow to keep. HK-11 runs only the edited site's tests. |
| Lint or type-check with TypeScript | No TypeScript (D-11). `// @ts-check` is checked by the editor. A `tsc --noEmit` hook would need a dev dependency and a decision entry. |
| Deployed-URL checks | They need the network and the hosts. They run at gates, by hand, with saved output. |

## 5. Install order

HK-10, HK-12 and HK-13 need no tool and can be installed first if approved. HK-1 to HK-4 and HK-9 follow MF-12. HK-6 follows MF-1. HK-7 follows MF-11. HK-8 follows MF-7. HK-5 and HK-11 follow testing-site TS-1. Each installation is recorded in `docs/STATUS.md`.
