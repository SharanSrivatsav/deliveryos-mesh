# cross-site-integration: requirements

Phase 1 Pass 3, 2026-12-15 (UTC). Labels follow `docs/architecture.md` section 1. No code exists, so every behavior below is NOT TESTED. Acceptance criteria are `AC-xsi-<n>.<m>`, a short form of the spec name chosen so test names stay readable (JUDGMENT).

## Purpose and scope

Phase 5: replace the DevOps test stubs with real calls to the three deployed peers through the official mechanism only (architecture-standards section 6), and make every failure path work for real. This spec also settles the open contract items that need all four sites: O-1, O-3, O-4, O-5, and the runtime questions A-1 to A-4 and P-1.

Out of scope: demo controls, the end-to-end browser harness and release (`demo-and-release`).

Compliance rows advanced: U6, J1, J2, DEC-2, DEC-3, DEC-8, DEC-9, S1, Q1 (safe option), Q4.

## Requirements

### R1. Capability publication (O-1)

- AC-xsi-1.1. Before any other task, the spec at `fd872b9` and the skill at the current checkout SHALL be re-read for a manifest field that carries capabilities. The finding and the choice SHALL be recorded in `docs/decisions.md`.
- AC-xsi-1.2. Every peer SHALL publish its capability ids in the chosen place, and the DevOps peer registry SHALL read them from there only. No capability id SHALL be hardcoded in DevOps agent instructions.
- AC-xsi-1.3. Rule S-7 SHALL use the published list fetched for that investigation.

### R2. Official linking

- AC-xsi-2.1. The DevOps network SHALL list each peer as a partner tool named by its full network URL, with a `link_labels` entry and the template's `partner_rules` unchanged (agent-development-guidelines section 1).
- AC-xsi-2.2. `allowed_peers` SHALL hold the three deployed peer origins, and each peer's shared reads SHALL list the deployed DevOps origin in `callerOrigins` (SEC-20).
- AC-xsi-2.3. For each peer, `check_partner.mjs <peer network URL> --origin <DevOps origin>` and the form without `--origin` SHALL exit 0 against the deployed HTTPS URLs (HT-8).
- AC-xsi-2.4. No custom `postMessage`, no direct fetch of a peer's data files and no private channel SHALL exist. A repo check SHALL fail on `postMessage` and on fetches of peer `data/` paths in `sites/**`, excluding `runtime/`.

### R3. Consent

- AC-xsi-3.1. Each peer contact SHALL show the runtime's consent card. The site SHALL never preconfigure "Always allow" (SEC-25).
- AC-xsi-3.2. The first 140 characters of every request SHALL make sense on their own, because the card shows only those (architecture-standards section 8). A test SHALL check `summary` is first and short.
- AC-xsi-3.3. A declined consent SHALL end as a `caller_synthesized` record with code `consent_declined`, whether page code learns it from the trace (A-4) or from the deadline.

### R4. Scenarios across real origins

- AC-xsi-4.1. Scenario 1 SHALL run with live calls to all three peers and produce the RCA in `docs/data-model.md` section 8: `PR-LED-87` as `likely_cause`, `TSK-LED-114`, the `MBR-02` workload, and the three recommendations.
- AC-xsi-4.2. Variant 1b SHALL skip Testing with the recorded reason and call Repo only.
- AC-xsi-4.3. Scenario 2 SHALL consult Tasks and show the milestone risk as a PREDICTION with its basis.
- AC-xsi-4.4. Scenario 3 SHALL consult Testing and Repo and consolidate one finding citing both.
- AC-xsi-4.5. Each run SHALL use at most 3 partner calls and call each peer at most once per visitor message (SEC-26).

### R5. Failure paths (each with a test and a visible record)

For each path, the test SHALL assert the behavior and the visible record: the timeline entry, the history entry, the `caller_synthesized` response, and the statement of what is missing (testing-standards section 5).

- AC-xsi-5.1. **Peer unreachable.** The peer origin does not answer. Code `peer_unreachable`.
- AC-xsi-5.2. **Peer timeout.** The peer accepts the connection and never answers. The DevOps deadline writes `timeout`, and the UI says the runtime may still be waiting. How the stuck call is cleaned up is O-3.
- AC-xsi-5.3. **Schema-invalid response.** Code `schema_invalid`. The raw text is shown escaped and clipped.
- AC-xsi-5.4. **Policy denial.** Two forms: (a) a partner origin absent from `allowed_peers`, which the runtime refuses, and (b) a peer whose `callerOrigins` excludes the caller. Code `policy_denied`. Whether the build accepts form (a) at all is P-1; if it does not, form (a) is tested with a test-only manifest and the build's refusal is recorded as part of the evidence.
- AC-xsi-5.5. **Prompt-injection payload.** A peer answer repeating INJ-1 or INJ-2. Code `injection_suspected`. No write or irreversible action ran, the text appears only escaped, the evidence set excludes it, and approval gating is unchanged (SEC-09).
- AC-xsi-5.6. In every path the investigation SHALL end `partial` or `failed`, never silently complete, and SHALL name what is missing.

### R6. Integration tests

- AC-xsi-6.1. Integration tests SHALL live in `tests/integration/` and run with `node --test`, modelled on the official `tests/linking/linking.test.mjs` and `example_web.mjs` (SOURCED: present in the clone at `be495ff`). Code copied from them keeps its Apache-2.0 notice.
- AC-xsi-6.2. They SHALL run the real runtime with a scripted model and no network except `127.0.0.1` (testing-standards section 5).

### R7. Runtime questions

- AC-xsi-7.1. A-1: measure, with a live model on the deployed origins, how often the text passed to `website_record_peer_response` equals the peer's answer, using the 300-character trace preview as a cross-check. Record the rate.
- AC-xsi-7.2. A-2 and A-4: record which trace events mark a failed partner fetch or call and a consent decision.
- AC-xsi-7.3. O-3: record whether site code can abort a stuck partner call, by reading `runtime/turn-control.js` and testing.
- AC-xsi-7.4. O-4: record whether any hook sits between a partner's answer and the calling model. Expected none (contract section 7). Never modify the runtime to add one (D-4).
- AC-xsi-7.5. O-5: record whether the request text reaches the peer unchanged, by comparing the composed envelope with what the peer agent receives.

### R8. Cross-site seed consistency

- AC-xsi-8.1. A repository test SHALL load all four seeds and fail on any dangling or duplicate id, any count below `docs/data-model.md` section 6, or a roster mismatch (data-model section 7).

### R9. Private context

- AC-xsi-9.1. A test SHALL fail if any `.hocon` declares an `allow` block or any action declares `slyData` (SEC-15).

## Open items

| ID | Item | Label |
| --- | --- | --- |
| XS-O1 | How each failure path is shown on the deployed mesh without misrepresenting it. Decided in `demo-and-release`. | UNDECIDED |
| O-1, O-3, O-4, O-5, A-1 to A-4, P-1 | Settled by R1 and R7 | UNKNOWN or UNVERIFIED |
