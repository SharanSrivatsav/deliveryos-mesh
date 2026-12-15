# Decision log

Decisions that change what we build, which tools we use, or what we claim, with the alternatives we rejected and why. Add an entry whenever a steering file says "record it in `docs/decisions.md`".

**Scope of this file today.** It holds tool and dependency decisions, which have a recording requirement in `.kiro/steering/coding-conventions.md`. It also holds the 2026-12-15 revision of D-5 (inference for judges). The design decisions D-1 to D-13 are recorded as rows `DEC-1` to `DEC-13` in `docs/compliance-matrix.md` (section J) and explained in `.kiro/steering/`. They will be moved here, with their rejected alternatives, when the full decision log is written (Phase 1 deliverable F.3).

Entry format: ID, date (UTC), status, decision, alternatives rejected, reason, constraints, evidence.

---

## TOOL-1. `tools/validate_contract.py` is a dev-only Python tool

- **Date:** 2026-12-14 (UTC)
- **Status:** accepted
- **Compliance rows:** P4 (third-party tools), S1 (no harmful code), DEC-10, EV-1 to EV-3

### Decision

`tools/validate_contract.py` is a Python script that checks `specs/evidence-contract.schema.json` and the examples in `specs/evidence-contract.md` with the independent `jsonschema` package. It is a **developer tool only**. It is **not shipped with any site**, not copied into `sites/`, not imported by any page, and not part of the submission's runtime. Visitors never run it.

It is the one exception to the rule that `tools/` holds zero-dependency Node scripts (`.kiro/steering/coding-conventions.md`, section 1).

### What it needs

| Item | Detail |
| --- | --- |
| Interpreter | Python (3.15.2 on the machine used) |
| Package | `jsonschema` 4.26.0, installed per developer with `python -m pip install --user jsonschema`. MIT licence, from `pip show`. |
| Where it lives | On the developer's machine only: `C:\Users\VICTUS\AppData\Roaming\Python\Python315\site-packages`. **Not vendored, not committed, no `requirements.txt`, no `package.json`.** |
| Its own dependencies | `attrs`, `jsonschema-specifications`, `referencing`, `rpds-py` (from `pip show`). Their licences were not individually checked. They are installed on the developer's machine and are not redistributed. UNVERIFIED. |

### Alternatives rejected

| Alternative | Why not |
| --- | --- |
| Ajv through npm | Needs a `package.json` and `node_modules`, and a network install. Pass 1 had a "no package files" constraint. Reconsider as a **second** dev-only engine later. It would be used the same way, never shipped. |
| Keep only the JavaScript self-check | It shares our own reading of the keywords, and it missed a real defect (below). |
| Check the examples by hand | Not repeatable, and not independent. |
| Put a validator in the sites now | The browser validator is a separate deliverable (`mesh-foundation`, DEC-10). It must be tested against the same corpus, and this tool is how that corpus is first proven. |

### Why a second engine was worth a Python dependency

The first run of the independent engine found a real bug. Python's `$` matches just before a trailing newline, and JavaScript's does not, so the same schema accepted `"A claim.\n"` in one engine and rejected it in the other. All 11 patterns in the schema were affected. They now end in `$(?!\n)`, which behaves the same in both engines. A JavaScript-only check had passed. The saved evidence is in `docs/validation/2026-12-14-evidence-contract-jsonschema.txt`.

### Constraints that keep it dev-only

1. **No Python under `sites/`.** A repo check (to be added to the hooks proposal) fails if any `*.py` file appears under `sites/`.
2. No site, test or build step imports from `tools/validate_contract.py`.
3. A task or hook that runs it must say "requires Python and `jsonschema`" and skip with a clear message, not fail, where they are absent. A skipped run is **not** evidence. Evidence needs the saved output with the header described in `.kiro/steering/testing-standards.md` section 1.
4. If Python is later dropped, replace it with a Node check that reads the same corpus. Keep the corpus in `specs/evidence-contract.md`.

### Evidence

- Output: `docs/validation/2026-12-14-evidence-contract-jsonschema.txt`. Exit code 0. It lists the file hashes of the tool, the schema and the document.
- Result at that time: meta-schema PASS; 11 of 11 examples as tagged; 45 of 45 mutations rejected; 7 of 7 controls accepted.
- The script's own docstring says this exception is "recorded in docs/decisions.md when that file exists". That file now exists and this is the entry. The docstring was not edited, so the recorded hash of the script stays valid.

---

## D-5 (revised). Judges use BYOK; the scripted mode is an optional stretch

- **Date:** 2026-12-15 (UTC)
- **Status:** accepted, on the entrant's instruction of 2026-12-15. It replaces the earlier D-5.
- **Compliance rows:** T1, DEC-5, C1. Organizer questions Q5 and Q5a.

### Previous decision

"The no-key path is a labeled scripted mode. A publisher-funded router is an optional add-on allowed only if the rules permit it (Q5). Scripted output is never presented as live AI." That decision is recorded as DEC-5 in `docs/compliance-matrix.md`.

### Decision

1. **BYOK is the judge path.** The basis is an organizer comment: "Judges will have their own LLM keys. Fallback is optional." It is SOURCED from a comment by Olivier Francon, labelled Manager, in another entrant's thread (`docs/validation/2026-12-15-devpost-discussions.txt` lines 7-10 and 278-281). That file is an entrant's copy with no URL or capture time. The comment is not a rule. Rules line 106 ("free of charge and without any restriction") is unchanged.
2. **The labeled scripted mode is an OPTIONAL stretch and the FIRST scope cut.** If it is built, scripted output is never presented as live AI. Spike IP-S1 no longer gates site code.
3. **No publisher-funded router is planned.** The organizer also wrote that "apparently all the credits have already been claimed" (same file, lines 266-269).
4. **Gate BYOK-1** checks that BYOK works from a static site with at least two providers. It runs on Friday 2026-12-18 with SPIKE-1 (`docs/inference-plan.md` section 4.1).
5. **Scope-cut order.** First the scripted mode, then the health score (DH-1).

### Alternatives rejected

| Alternative | Why not |
| --- | --- |
| Keep the scripted mode as the required default | It puts an unproven piece (IP-S1, UNVERIFIED) on the critical path, while the organizer comment says a fallback is optional. |
| A publisher-funded proxy | It costs the entrant, needs a server with spending caps, and the credits are claimed. |

### Constraints, and conflicts this decision creates

These texts still describe the old D-5. They are not edited in this change. They need updating in Pass 3, or the entrant must say which governs.

- `.kiro/steering/hackathon-compliance.md`, "Never" list: "Rely on a judge supplying a key."
- `.kiro/steering/product-vision.md`, "Audience": judges must "be able to use it with no API key and no login".
- `docs/master-prompt.md`, section 3 item 7 ("Judges must be able to use the project without supplying their own API key") and section 11 (a scripted fallback mode).
- `docs/compliance-matrix.md` rows T1 and DEC-5.
- `.kiro/steering/agent-development-guidelines.md` section 7, and `.kiro/steering/ui-design-standards.md` section 3. These only matter if the scripted mode is built.
- `docs/delivery-health-model.md`, which still calls the health score "the first feature removed". Under item 5 above it is the second.

JUDGMENT: the entrant's latest instruction governs the design, but the steering files above are loaded into every session. Until they are updated, they will keep pointing work toward a no-key path.

### Evidence

- The organizer comments are quoted in `docs/organizer-qa.md`, "Organizer replies from an entrant-copied file", blocks R1 and R10.
- BYOK-1 output: pending, `docs/validation/2026-12-18-byok-1.txt`.
