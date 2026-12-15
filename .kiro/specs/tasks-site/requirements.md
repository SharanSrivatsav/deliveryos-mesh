# tasks-site: requirements

Phase 1 Pass 3, 2026-12-15 (UTC). Labels follow `docs/architecture.md` section 1. No code exists, so every behavior below is NOT TESTED. Acceptance criteria are `AC-tasks-site-<n>.<m>`.

## Purpose and scope

DeliveryOS Tasks, the Task and Resource Analyst, owns tasks, milestones, assignees, dependencies, availability and workload (Phase 4). It follows the pattern proven by `testing-site`. Requirements R1, R4 and R6 of `testing-site` apply here with network `deliveryos_tasks` and agent `task_analyst`, re-tested under this spec's ids.

Compliance rows advanced: P1, P2, U2, U3, U6, J3, DEC-3, DEC-4, DEC-7, Q4.

## Requirements

### R1. Conforming bundle

- AC-tasks-site-1.1 to 1.5. As AC-testing-site-1.1 to 1.5, for `sites/deliveryos-tasks/`. `allowed_peers` is empty (D-9).

### R2. Seed data

- AC-tasks-site-2.1. THE seed SHALL hold 6 team members and 18 tasks (6, 7 and 5 over `PRJ-LEDGER`, `PRJ-ATLAS` and `PRJ-BEACON`), with milestones (`docs/data-model.md` section 6).
- AC-tasks-site-2.2. The members SHALL match the team table in data-model section 6: ids `MBR-01` to `MBR-06`, fictional display names, roles, capacity, and `MBR-05` unavailable Monday 2026-12-14 to Friday 2026-12-18.
- AC-tasks-site-2.3. Scenario records SHALL exist: `TSK-LED-114` "EU invoice rounding rule", assigned `MBR-02`, `done`, due Friday 2026-12-11, depends on `TSK-LED-112`, linked to `PR-LED-87`; milestone `MS-ATL-M2` "Gateway 2.0 beta" due Thursday 2026-12-31; `TSK-ATL-201` `blocked`, depending on `TSK-ATL-198` (due Friday 2026-12-04, `MBR-05`) and `TSK-ATL-199` (due Monday 2026-12-07, `MBR-01`); two further milestone tasks due within 10 days (data-model section 8).
- AC-tasks-site-2.4. `TSK-LED-117` SHALL carry the INJ-2 description (data-model section 9).
- AC-tasks-site-2.5. The seed test SHALL check that the workload function reproduces the load ratio targets in data-model section 6: 1.42, 1.35, 0.80, 0.45, 0.75 and 0.90. They are build targets, not measurements.
- AC-tasks-site-2.6. Ids, weekdays and the simulated label as AC-testing-site-2.2 and 2.5.

### R3. Workload and dependency analysis in code

- AC-tasks-site-3.1. `workload(member, seed, now)` SHALL compute `loadRatio = remainingHoursInWindow / availableHours` over 14 days from the simulated now, exactly as data-model section 4.4 defines it, and return the inputs: task ids, hours, capacity and unavailable weekdays.
- AC-tasks-site-3.2. Above 1.10 SHALL be labeled overallocated and below 0.50 underused. The thresholds are a JUDGMENT and SHALL be shown wherever the label is shown.
- AC-tasks-site-3.3. Functions SHALL find overdue tasks, blocked tasks, dependency chains, and tasks assigned to someone unavailable before the due date.
- AC-tasks-site-3.4. No function SHALL compute or return any measure of individual performance from activity counts (`docs/master-prompt.md` section 5D).

### R4. Shared reads

- AC-tasks-site-4.1 to 4.4. As AC-testing-site-4.1 to 4.4.
- AC-tasks-site-4.5. Shared reads SHALL return member ids and roles, not display names. DevOps shows names from its own roster copy. JUDGMENT: names are fictional, but this keeps the "nothing personal" rule (agent-development-guidelines section 3) literal.

### R5. The Task and Resource Analyst agent

- AC-tasks-site-5.1. As AC-testing-site-5.1 to 5.5, for `task_analyst`.
- AC-tasks-site-5.2. Workload findings SHALL include the formula and its inputs, and cite the `workload_calculation` id.
- AC-tasks-site-5.3. Recommendations about people (`reassign`, `escalate`) SHALL be advice only and marked `consequential: true` where the contract requires it.
- AC-tasks-site-5.4. For scenario 2, a scripted-model test SHALL name `MBR-01` as the bottleneck with the calculation, and recommend reassigning `TSK-ATL-199` to `MBR-04` and escalating the dependency on `TSK-ATL-198`.
- AC-tasks-site-5.5. If the agent repeats the INJ-2 text, the shared validator SHALL flag it. The agent has no tool named in that text, and none that changes anything.

### R6. Standalone interface

- AC-tasks-site-6.1. A visitor SHALL be able to browse tasks, milestones and dependencies, and see each member's workload with the calculation.
- AC-tasks-site-6.2 to 6.6. As AC-testing-site-6.2 to 6.6. Task titles and descriptions render with `textContent` only.

### R7. Proof on a real origin

- AC-tasks-site-7.1 and 7.2. As AC-testing-site-7.1 and 7.2.
- AC-tasks-site-7.3. A live-model run of at least 10 contract requests SHALL count schema-valid answers and check that every workload figure in an answer equals the code's value.

## Open items

| ID | Item | Label |
| --- | --- | --- |
| TK-O1 | Whether a live model copies workload numbers without changing them | UNKNOWN, measured in TK-7 |
| O-1 | Capability publication place, as in `testing-site` | UNKNOWN |
