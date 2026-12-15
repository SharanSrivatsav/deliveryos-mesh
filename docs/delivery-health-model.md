# Delivery health model

Phase 1, Pass 2, deliverable C. Draft for the entrant's review. Written 2026-12-15 (UTC) on top of commit `4c7010c`. Labels are defined in `docs/architecture.md` section 1.

The health engine runs in DevOps page code. It turns pipeline data and peer evidence into a score from 0 to 100, a risk level and labeled predictions (master prompt section 8, SOURCED). **No engine code exists, so every formula, threshold and behavior here is NOT TESTED.** Every default weight and threshold is a JUDGMENT, and visitors can change the weights.

**Second scope cut.** If the schedule slips, the health score is the second feature removed, after the optional scripted mode (entrant's decisions of 2026-12-15, recorded with DH-1 and D-5 revised). Nothing else in DevOps depends on it: the RCA, approvals, timeline and audit log do not read the score (NOT TESTED). If it is cut, the master prompt's section 8 is not delivered, and the submission text must not claim it.

## 1. Rules the engine follows

| Rule | Label |
| --- | --- |
| Every number shown has its inputs one click away: numerator, denominator, window and source record ids. | NOT TESTED |
| No random numbers, no hardcoded statistics, no unexplained scores. | SOURCED (master prompt sections 8 and 9); NOT TESTED |
| A metric whose inputs are missing is shown as missing, never estimated or zero-filled. | NOT TESTED |
| Predictions are labeled PREDICTION ("estimate"), come with their basis and limitations, and are never high confidence. | SOURCED (contract section 5 rule for `PREDICTION`); NOT TESTED |
| Peer-provided inputs come only from validated contract responses. | NOT TESTED (SEC-04) |
| Scores are computed per project, over a 14-day window ending at the simulated now (`docs/data-model.md` section 1). | JUDGMENT |

## 2. Metrics

`clamp(x)` limits x to the range 0 to 100. "Window" is the 14 days before the simulated now.

| Id | Metric | Definition | Sub-score (0 to 100) | Source | Default weight |
| --- | --- | --- | --- | --- | --- |
| M1 | Task completion | Done tasks ÷ all tasks in the project's current milestone | `100 × M1` | Tasks | 10 |
| M2 | Overdue tasks | Open tasks with due date before now ÷ open tasks | `100 × (1 − M2)` | Tasks | 15 |
| M3 | Open blockers | Count of tasks that are `blocked`, or depend on an unfinished task that is overdue | `clamp(100 − 25 × M3)` | Tasks | 15 |
| M4 | Failed deployments | Count of failed deployments in the window | `clamp(100 − 34 × M4)` | DevOps | 5 |
| M5 | Deployment success rate | Passed deployments ÷ all deployments in the window. Missing if there are none. | `100 × M5` | DevOps | 15 |
| M6 | Test failure rate | Failed ÷ (passed + failed) test case results in CI runs in the window. Skipped cases are excluded. | `clamp(100 × (1 − M6 ÷ 0.20))`, so a rate of 20% or more scores 0 | Testing | 15 |
| M7 | Review delay | Median hours from PR opened to first review, over PRs opened in the window. An unreviewed PR counts its hours until now. | 100 at 24 hours or less, 0 at 120 hours or more, linear between | Repo | 10 |
| M8 | Workload imbalance | Share of the project's assignees whose load ratio is above 1.10 or below 0.50 (`docs/data-model.md` section 4.4) | `100 × (1 − M8)` | Tasks | 10 |
| M9 | Milestone progress | Remaining-hours burn-down against a straight line from milestone start to due date: (planned hours due by now ÷ total) compared with (completed hours ÷ total) | `clamp(100 × completed ÷ planned)`. 100 if nothing is planned yet. | Tasks | 5 |

The weights add up to 100. JUDGMENT: M4 has a low weight because M5 already covers deployments. It is kept because the master prompt lists it (SOURCED, section 8).

## 3. The score

```text
available   = metrics whose inputs are present and valid
coverage    = sum(weight of available) / sum(all weights)
score       = sum(weight_i × subscore_i for i in available) / sum(weight of available)
contribution_i = weight_i × subscore_i / sum(weight of available)   (points of the score)
```

| Case | Shown as | Label |
| --- | --- | --- |
| Coverage 100% | The score and its risk level | NOT TESTED |
| Coverage at least 50% but below 100% | "Health 72 (partial)", followed by the missing metrics and the site each one needed. Weights are renormalized over the available metrics, and the UI says so. | JUDGMENT for the 50% bar; NOT TESTED |
| Coverage below 50% | No score. "Insufficient data: Testing, Tasks unavailable." The available metrics are still listed. | JUDGMENT; NOT TESTED |

Each metric row in the UI shows its value, sub-score, weight, contribution, inputs and source. The contributions add up to the score, apart from rounding. The rounding rule is one decimal place inside the engine and a whole number on display. NOT TESTED.

## 4. Risk level

| Score | Risk level |
| --- | --- |
| 80 to 100 | Low |
| 60 to 79 | Moderate |
| 40 to 59 | High |
| Below 40 | Critical |

Overrides: an open `sev1` incident makes the level at least High, and an open `sev2` makes it at least Moderate. The override is shown next to the level, with the incident id. All thresholds are a JUDGMENT. NOT TESTED.

## 5. Predictions (estimates)

### 5.1 Milestone risk

- **Method.** `burnRate` is the hours of tasks completed per weekday over the last 10 weekdays. `projectedFinish = now + remainingHours / burnRate`, counted in weekdays. If `projectedFinish` falls after the milestone due date, the milestone is "at risk", with the number of days late.
- **Confidence.** Low if fewer than 5 tasks were completed in the sample, otherwise medium. Never high (SOURCED: contract section 5).
- **Basis, always shown.** For example: "Estimate: 46 remaining hours at 6.5 hours per weekday finishes Monday 2027-01-04, after the due date Thursday 2026-12-31." These numbers are illustrative, not seed data.
- **Limitations, always shown.** The estimate assumes the recent pace continues and ignores holidays. It does not account for dependencies whose owner is unavailable, which are listed separately.

All NOT TESTED.

### 5.2 Quality trend and deployment stability

- **Quality trend.** M6 per CI run over the project's last 4 runs, as an SVG line with a table alternative (ui-design-standards section 5).
- **Deployment stability.** M5 over the last 5 deployments, plus each failed deployment's failing stage.

Both are descriptive, not predictions. NOT TESTED.

## 6. Where the inputs come from (DH-1, ACCEPTED)

| Metrics | Owner | How DevOps gets them | Label |
| --- | --- | --- | --- |
| M4, M5 | DevOps | Its own pipeline and deployment records | NOT TESTED |
| M1, M2, M3, M8, M9 | Tasks | Peer call | See DH-1 |
| M6 | Testing | Peer call | See DH-1 |
| M7 | Repo | Peer call | See DH-1 |

**DH-1: ACCEPTED on 2026-12-15 by the entrant. Contract v1.1.0 adds `metrics[]`.**

The problem it solves: contract v1.0.0 has no field for a numeric metric. Findings carry text statements, labels and references (SOURCED: `specs/evidence-contract.md` section 3.4). DevOps must not parse numbers out of untrusted prose. It must not fetch a peer's data files directly either, because architecture-standards section 6 rules that out. Without the change, only M4 and M5 are available. That is a coverage of 20%, so with the rule in section 3 the engine would show no score at all.

| Option | Description | Status |
| --- | --- | --- |
| A | Contract v1.1.0 adds an optional `metrics[]` to the response. Each item is `{metricId, numerator, denominator, unit, windowFrom, windowTo, evidenceRefs[]}` with integer numerator and denominator. The peer's shared read computes the numbers. DevOps recomputes each ratio itself and rejects inconsistent items. The UI labels these values "peer-reported". | **ACCEPTED**. NOT TESTED. |
| B | Parse numbers from finding statements with `evidenceType: aggregate`. | Rejected: parsing untrusted prose (JUDGMENT) |
| C | DevOps reads peer seed files directly. | Rejected: breaks architecture-standards section 6 |

**What is not done yet.** v1.1.0 needs a new schema file and a new `contractVersion` value (SOURCED: contract section 9), plus examples, mutations and validator tests. That is a later task. It may also need number keywords such as `minimum`, beyond the 27 keywords the browser validator plans to support (D-10). Whether those keywords are already in the set is UNVERIFIED. This pass does not change the contract.

**Integrity limit, stated honestly.** The peer's numbers reach DevOps inside an answer passed through `website_record_peer_response`. They are relayed by the model, not proof of the peer's exact words or numbers. In scripted mode the peer script is designed to copy the computed numbers exactly. With a live model, the peer agent could copy a number wrongly. DevOps can check that each item is consistent with itself, but cannot check it against the peer's records. That is why the values are labeled "peer-reported" (JUDGMENT). NOT TESTED.

## 7. Configuration

- Weights are editable in Delivery Health, as integers from 0 to 50 each. The editor shows the running total and refuses a total of 0.
- A changed weight set is stored in Settings and recorded in the audit log.
- "Restore defaults" returns to section 2.

NOT TESTED.

## 8. Worked example (illustrative inputs, not seed data)

Suppose a project has these sub-scores: M1 60, M2 70, M3 50, M4 66, M5 67, M7 40, M8 67, M9 80, with M6 missing because Testing is unreachable.

- **Coverage.** The available weights add up to 85. Coverage is 85%, so the score is partial.
- **Weighted sum.** 10×60 + 15×70 + 15×50 + 5×66 + 15×67 + 10×40 + 10×67 + 5×80 = 600 + 1050 + 750 + 330 + 1005 + 400 + 670 + 400 = 5,205.
- **Score.** 5,205 ÷ 85 = 61.2. The display shows "Health 61 (partial): Testing unavailable, test failure rate missing".
- **Risk level.** 61 is in the Moderate band. An open `sev2` incident would make it at least Moderate, so it stays Moderate.

This arithmetic was done by hand and is NOT TESTED. A unit test will reproduce it.

## 9. Tests (planned)

| Test | Label |
| --- | --- |
| Each metric formula against hand-built fixtures, including zero denominators (the metric must come out missing, not zero) | NOT TESTED |
| Contributions sum to the score, and the section 8 example reproduces | NOT TESTED |
| Coverage thresholds, partial labeling and the insufficient-data case | NOT TESTED |
| Risk bands and the sev overrides | NOT TESTED |
| The prediction is never high confidence and always has a basis | NOT TESTED |
| Peer metric items with an inconsistent ratio are rejected (option A, ACCEPTED) | NOT TESTED |

## 10. Open items

| Id | Item | Label |
| --- | --- | --- |
| DH-1 | How peer metrics reach DevOps (section 6). ACCEPTED: contract v1.1.0 adds `metrics[]`. Schema change not made yet. The health score is the second scope cut, after the scripted mode. | ACCEPTED |
| DH-2 | Whether the default weights and thresholds suit judges reading the screen. Review with the entrant in Phase 3. | JUDGMENT |
| DH-3 | Whether 14 days is the right window for the seed's spread of dates | JUDGMENT |
