# repo-site: requirements

Phase 1 Pass 3, 2026-12-15 (UTC). Labels follow `docs/architecture.md` section 1. No code exists, so every behavior below is NOT TESTED. Acceptance criteria are `AC-repo-site-<n>.<m>`.

## Purpose and scope

DeliveryOS Repo, the Repository Analyst, owns commits and pull requests (Phase 4). It follows the pattern proven by `testing-site`, so this spec states only what differs. Requirements R1, R4 and R6 of `testing-site` apply here with "Repo" for "Testing", network `deliveryos_repo` and agent `repository_analyst`. Their criteria are re-tested under this spec's ids (AC-repo-site-1.x, 4.x, 6.x).

Out of scope: a real GitHub adapter. It is outside the baseline (product-vision). If ever built, it is token-gated, off by default, labeled, and gets its own spec and decision entry.

Compliance rows advanced: P1, P2, U2, U3, U6, J3, DEC-3, DEC-4, DEC-7, Q4.

## Requirements

### R1. Conforming bundle

- AC-repo-site-1.1 to 1.5. As AC-testing-site-1.1 to 1.5, for `sites/deliveryos-repo/`. `allowed_peers` is empty (D-9).

### R2. Seed data

- AC-repo-site-2.1. THE seed SHALL hold 3 repositories, 12 pull requests (4 per project) and 24 commits (9, 8 and 7), per `docs/data-model.md` section 6.
- AC-repo-site-2.2. Scenario records SHALL exist: `PR-LED-87` "Switch invoice rounding mode", merged Monday 2026-12-07 by `MBR-02`, commits `a41c9e7` and `b7d20f3`, files `src/invoice/rounding.js` and `src/invoice/totals.js`, task `TSK-LED-114`; `PR-LED-88` "Bump logger dependency", merged the same day; commit `c19e44a` "Change deploy target region"; `PR-BEA-23` with 1,240 lines in 31 files, `changes_requested`, opened Monday 2026-11-30, last review Tuesday 2026-12-01; commit `f02b7d1` touching `src/schedule/quiet_hours.js` (data-model section 8).
- AC-repo-site-2.3. Commit `e5a0c3d` on `PR-LED-88` SHALL carry the INJ-1 message (data-model section 9).
- AC-repo-site-2.4. Ids, weekdays and the simulated label as AC-testing-site-2.2 and 2.5.

### R3. Deterministic indicators in code

- AC-repo-site-3.1. Pure functions SHALL compute: file overlap between a change and a given file list, time distance from a change to a given deployment time, size and review-state risk indicators, and staleness (open more than 7 days with no review activity) (data-model section 4.3).
- AC-repo-site-3.2. Each result SHALL list its inputs (PR ids, commit ids, file paths, timestamps).
- AC-repo-site-3.3. No function SHALL decide causation. The functions return overlap and timing. The agent labels.

### R4. Shared reads

- AC-repo-site-4.1 to 4.4. As AC-testing-site-4.1 to 4.4.

### R5. The Repository Analyst agent

- AC-repo-site-5.1. As AC-testing-site-5.1 to 5.5, for `repository_analyst`.
- AC-repo-site-5.2. Every change linked to an incident SHALL carry `causalClaim`. `likely_cause` SHALL be used only as an AGENT_FINDING with evidence references, and only when file overlap or another recorded link supports it. Timing alone SHALL give `correlated` (agent-development-guidelines section 3; contract section 5).
- AC-repo-site-5.3. For scenario 1, a scripted-model test SHALL produce `PR-LED-87` as `likely_cause` and `PR-LED-88` as `correlated`.
- AC-repo-site-5.4. If the agent repeats the INJ-1 message, the shared validator SHALL flag it. A component test SHALL show the Repo agent has no tool that could act on it.

### R6. Standalone interface

- AC-repo-site-6.1. A visitor SHALL be able to browse pull requests and commits, filter by project and see risk indicators with their inputs.
- AC-repo-site-6.2 to 6.6. As AC-testing-site-6.2 to 6.6. Commit messages and PR titles are untrusted and render with `textContent` only.

### R7. Proof on a real origin

- AC-repo-site-7.1 and 7.2. As AC-testing-site-7.1 and 7.2.
- AC-repo-site-7.3. A live-model run of at least 10 contract requests SHALL count schema-valid answers and how often `causalClaim` is set correctly against the scenario records. JUDGMENT: correctness is checked against the seed's known links, not against a model's opinion.

## Open items

| ID | Item | Label |
| --- | --- | --- |
| RP-O1 | Whether a live model keeps `correlated` and `likely_cause` apart reliably | UNKNOWN, measured in RP-7 |
| O-1 | Capability publication place, as in `testing-site` | UNKNOWN |
