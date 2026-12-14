# DeliveryOS Mesh: project status

Rebuilt from the files on 2026-12-15 (context recovery). If this file disagrees with the rules or a source file, the source file wins. Update this file at the end of every pass.

## Phase and pass

- **Phase 1 (Foundation), pass 1 is done. Pass 2 is NOT started and waits for the user.**
- No application code exists. `sites/deliveryos-*/` hold only `.gitkeep`.
- HEAD is `1f9eb55`. Nothing has been pushed (`origin/main` is `1dc32f8`).

## Done, with commits

| Commit | What |
| --- | --- |
| `e80e8d7` | Repo structure |
| `5d0c24b` | Official rules snapshot (`docs/hackathon-rules.md`); `reference/` git-ignored |
| `1dc32f8` | Phase 0: compliance matrix, submission checklist, judging map, research report |
| `b4ac45a` | Phase 1 pass 1: 8 steering files, evidence contract (schema and doc), validation evidence, Phase 0 logs, `docs/decisions.md` (TOOL-1), matrix sections J and K, internal deadline January 4 |
| `8d0a931` | Organizer forum topic link |
| `1f9eb55` | Posted organizer questions (verbatim, dated 2026-12-15), matrix Q rows, research-report section k note, `hackathon-compliance.md` link |

## In progress and exact next step

- **Uncommitted, in the git index only:** the independence declaration (`docs/organizer-qa.md` +17 lines, `docs/compliance-matrix.md` 2 lines). The user reverted both working-tree files, so the working tree equals HEAD and `git status` shows `MM`. A plain `git commit` would still commit the index. Ask the user: unstage it, or re-apply and commit it.
- Uncommitted new files from this recovery: `docs/STATUS.md`, `.kiro/steering/project-state.md`.
- **Next step:** wait for the user to approve Pass 2.
- Pass 2 scope, not started: C `docs/architecture.md`, `sequence-diagrams.md` (8 Mermaid), `hosting-plan.md`, `inference-plan.md`, `data-model.md`, `delivery-health-model.md`. D Kiro specs under `.kiro/specs/` (mesh-foundation, testing-site, devops-site, repo-site, tasks-site, cross-site-integration, demo-and-release). E proposed hooks list. F.2 matrix update, F.3 full `docs/decisions.md`. Gate report with the first three testing-site tasks.

## Decision IDs

D-1 to D-13 are rows `DEC-1` to `DEC-13` in `docs/compliance-matrix.md` lines 98-110. `docs/decisions.md` holds only TOOL-1 (line 11) today.

- D-1 One submitted URL, DevOps; it passes Stage One alone.
- D-2 Four genuinely different origins.
- D-3 `allowed_peers` are real origins; `actions.bridge` on every site with actions; `agent_mcp.available` false; no WebMCP claim.
- D-4 Official `runtime/` copied unmodified, Apache-2.0 attribution.
- D-5 No-key path is a labeled scripted mode; a proxy is optional (Q5).
- D-6 Recommendations are advice; consequential actions are `irreversible` with a UI Approve step; a test proves it.
- D-7 All data synthetic and labeled simulated.
- D-8 Rollback is not an agent tool; runs only via `approveAndRollback(approvalId)` from the UI Approve handler.
- D-9 Star topology: DevOps calls peers; peers never call each other.
- D-10 Hand-written browser validator for the 27 schema keywords.
- D-11 JavaScript with JSDoc and `// @ts-check`.
- D-12 Hand-written SVG charts and system fonts.
- D-13 Shared code copied into each site with a drift check.
- TOOL-1 `tools/validate_contract.py` is dev-only Python (`jsonschema` 4.26.0, MIT).

## Organizer questions

One Devpost topic, posted 2026-12-15 (entrant wrote "15-12-26", read as day-month-year): `forum_topics/46206`. Verbatim text in `docs/organizer-qa.md`. All **UNANSWERED as reported by the entrant**. The assistant cannot read the topic (HTTP 403).

| Q | Post | Topic | Safe option in force |
| --- | --- | --- | --- |
| Q1 | P2 | One submitted URL for four sites | DevOps passes alone |
| Q3 | P1 | Employee eligibility | Employee Prize only; no employer or non-public resources |
| Q4 | P2 | Peers assessed for Stage One? | All four built to the same standard |
| Q5 | P4 | Default inference, Otari credit limits | Scripted mode default; proxy optional; nothing depends on credits |
| Q6 | P3 | AI coding tools | Entrant reviews and owns every file; AI use disclosed |

Q2 was withdrawn.

## Open risks and UNKNOWN items

- Contract open items (`specs/evidence-contract.md` lines 636-640): O-1 where peers publish capability ids; O-2 whether a model emits exactly one valid JSON object; O-3 how a real peer timeout is enforced; O-4 any hook between a peer answer and the calling model; O-5 whether the model can alter the request text.
- UNKNOWN: bridge-frame storage partitioning; host headers and CSP support; whether the build accepts a manifest without a `cruse` block; whether CRLF breaks `build_network.mjs --check`; dark theme over runtime light defaults; whether the official validation script is published; licenses of the four `jsonschema` dependencies; whether Kiro is an AWS product and AWS counts as a Partner (rules section 2).
- Validator rules S-1 to S-11 are designed, not implemented.
- The edited runtime runs `read` and `write` actions without a dialog (spec 3.1 gap). Only `irreversible` prompts.
- Otari credits are "limited to the first 100 registrants" (official README). The independence wording "provided to all entrants" needs the entrant's check.
- No hosting or model-provider account exists yet.
- Four polished sites is a large scope for one entrant.

## Facts never to forget

- Submission ends **Monday, January 11, 2027, 8:00 am PT** (`docs/hackathon-rules.md` line 9). It cannot change afterward.
- Internal deadline: **January 4, 2027** (`docs/master-prompt.md` line 53).
- Judging ends Jan 18, 2027, 5:00 pm PT. All sites stay public, free, no login until then.
- **DevOps is the single submitted URL.** Four distinct origins.
- Official runtime unmodified. Scripted mode always labeled; never presented as live AI.
- Rollback runs only via the UI Approve click. All data synthetic and labeled.
- Never push. Never commit without being told. Never claim "verified" without saved output. Never invent values; mark UNKNOWN and ask.
- Spec target: MVP Profile 0.2 at `fd872b9`, compatible with 0.3.

## File map

- `docs/master-prompt.md` build instructions. `docs/hackathon-rules.md` official rules.
- `docs/compliance-matrix.md` rows, evidence, D-1 to D-13 (section J), EV-1 to EV-7 (section K).
- `docs/organizer-qa.md` posted questions and reply log. `docs/decisions.md` tool decisions.
- `docs/research-report.md` Phase 0 research. `docs/judging-map.md`. `docs/submission-checklist.md`.
- `docs/validation/` saved evidence and `phase0/` logs.
- `specs/evidence-contract.md` and `.schema.json` the cross-site contract. `tools/validate_contract.py` dev check.
- `.kiro/steering/` 8 files plus `project-state.md`. Always: product-vision, architecture-standards, security-requirements, hackathon-compliance, project-state.
- `reference/agentic-web` read-only official clone (git-ignored). Original at `D:\agentic-web-official`.
