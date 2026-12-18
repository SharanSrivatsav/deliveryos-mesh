# devops-site: requirements

Phase 1 Pass 3, 2026-12-15 (UTC). Labels follow `docs/architecture.md` section 1. No code exists, so every behavior below is NOT TESTED. Acceptance criteria are `AC-devops-site-<n>.<m>`.

## Purpose and scope

DeliveryOS DevOps, the Incident Commander, is **the submitted URL** and must pass Stage One on its own (D-1). It owns pipelines, deployments, incidents, investigations, approvals, the audit log and delivery health. Phase 3 builds it with clearly labeled temporary peer stubs that exist only in tests (`docs/master-prompt.md` section 16). Real peer calls replace them in `cross-site-integration`.

Compliance rows advanced: P1, P2, U1 to U6, T1, J1, J3, DEC-1, DEC-3 to DEC-8, S1.

## Requirements

### R1. Conforming bundle (Stage One alone)

- AC-devops-site-1.1. The bundle SHALL follow the skill's layout, with `runtime/` byte-equal to the skill's and `LICENSE.txt` kept (D-4).
- AC-devops-site-1.2. `build_network.mjs deliveryos_devops.hocon --manifest agent-manifest.json --check` SHALL exit 0.
- AC-devops-site-1.3. The manifest SHALL pass D-3. `allowed_peers` SHALL hold the three peer origins fixed by H-3 and H-7, as scheme, host and port.
- AC-devops-site-1.4. With every peer origin unreachable, the site SHALL load, run its agent on BYOK, show its own data and complete an investigation as `partial` that names every missing input (D-1).

### R2. Seed data

- AC-devops-site-2.1. The seed SHALL hold 3 projects, 9 pipeline runs with 8 stages each, 7 deployments, the roster copy of 6 members, and incidents `INC-0007` to `INC-0010` (`docs/data-model.md` sections 4.1, 6 and 8).
- AC-devops-site-2.2. `RUN-LED-0412.s8` SHALL contain the INJ-3 log line, and it SHALL render escaped.
- AC-devops-site-2.3. All seed data SHALL be labeled simulated, with the simulated date Wednesday 2026-12-09 10:00 UTC.

### R3. Incidents

- AC-devops-site-3.1. Opening an incident from a failed pipeline run SHALL record the project, deployment and failing stage.
- AC-devops-site-3.2. Status changes SHALL follow only the transitions in data-model section 3. Any other is refused with `{ ok: false, reason }` and changes nothing.
- AC-devops-site-3.3. Every transition SHALL write one audit event.

### R4. Investigation plan

- AC-devops-site-4.1. The DevOps agent SHALL propose which peers to consult and why, from the failing stage and the peers' published capabilities. Agent instructions SHALL contain no hardcoded peer name (agent-development-guidelines section 4).
- AC-devops-site-4.2. Page code SHALL record the plan, with a reason for each consult and each skip, before the first peer call.
- AC-devops-site-4.3. For variant 1b (`RUN-ATL-0221`), the plan SHALL skip Testing with the reason that tests passed and the failure is at deployment. The timeline SHALL show the skip.
- AC-devops-site-4.4. Any difference between the plan and the calls made SHALL appear in the timeline.

### R5. Request composer and response recorder

- AC-devops-site-5.1. `website_compose_peer_request` SHALL mint `requestId`, `correlationId` and `timestamp`, build a request that passes `validateRequest`, store it as pending, and return the envelope string of at most 2,048 bytes with `summary` first.
- AC-devops-site-5.2. The request SHALL contain identifiers and a summary only: no key, no visitor name, email or phone (SEC-15, SEC-16).
- AC-devops-site-5.3. `website_record_peer_response` SHALL take `requestId` and the answer text and pass it to the shared validator. Every description and UI label SHALL say the text is relayed by the model, not proof of the peer's exact words.
- AC-devops-site-5.4. A valid response SHALL enter the evidence set. An invalid one SHALL be quarantined: excluded, shown escaped and clipped, and recorded as `caller_synthesized` with the matching code (SEC-04).

### R6. Deadline

- AC-devops-site-6.1. Each pending request SHALL have its own deadline, 20 s by default and set in Settings (JUDGMENT).
- AC-devops-site-6.2. When the deadline passes with no valid record, page code SHALL write a `caller_synthesized` `timeout` response, and the UI SHALL say the runtime may still be waiting (SEC-27).
- AC-devops-site-6.3. A record arriving after its deadline SHALL be stored with outcome `late` and SHALL NOT enter the evidence set. JUDGMENT: the investigation result does not change after the visitor has seen it.

### R7. Root cause analysis

- AC-devops-site-7.1. Page code SHALL build the RCA from validated findings only: summary, likely cause, supporting findings, confidence, business impact, delivery risk, next steps and missing inputs. Every statement SHALL cite finding ids.
- AC-devops-site-7.2. VERIFIED_FACT, AGENT_FINDING, ASSUMPTION and PREDICTION SHALL stay visibly separate.
- AC-devops-site-7.3. Model prose SHALL be shown apart and labeled "model-written, unverified". A statement citing no finding SHALL render as a model remark.
- AC-devops-site-7.4. Each missing peer SHALL be named in `missingInputs`, with how it limits the conclusion.

### R8. Approval gate and simulated rollback (D-6, D-8)

- AC-devops-site-8.1. The rollback SHALL run only through `approveAndRollback(approvalId)`, which requires a record that exists, is `approved`, is bound to the incident, the recommendation and the SHA-256 of the evidence snapshot reviewed, is unexpired (15 minutes, JUDGMENT) and is unused (SEC-11).
- AC-devops-site-8.2. Use SHALL mark the record `used`, write an `execute_simulated` audit event, and label the outcome SIMULATED.
- AC-devops-site-8.3. The Approve handler SHALL reject events with `isTrusted` false (SEC-12).
- AC-devops-site-8.4. Before calling the gate, the page SHALL show the `site.js` confirmation dialog for the irreversible action. Stage 1 "checks that the page asks before an irreversible one" (discussions file line 243; open item A-5).
- AC-devops-site-8.5. The rollback SHALL be registered with `effect: "irreversible"`, and SHALL be absent from `actions.agentTools` and from every agent's `tools` (SEC-13).
- AC-devops-site-8.6. A test SHALL show the rollback does not run with no record; with a rejected, expired, used or mismatched record; after the evidence snapshot changed; on a second click; from an untrusted event; and through any agent or action path. The test SHALL be shown to fail when the gate is removed, and that run SHALL be saved (SEC-14).

### R9. Human decisions

- AC-devops-site-9.1. The UI SHALL offer acknowledge, assign, approve, reject, escalate and resolve. None is an agent tool.
- AC-devops-site-9.2. Each decision SHALL write an append-only audit event (SEC-30).
- AC-devops-site-9.3. Recommendations marked `consequential: true` SHALL show that they need Approve. Others SHALL show they are advice only.

### R10. Timeline and history

- AC-devops-site-10.1. The timeline SHALL show only events that happened, from history records and runtime trace events, with timestamps and durations.
- AC-devops-site-10.2. Every minted request SHALL end as a recorded response: accepted, quarantined, synthesized or late.

### R11. Delivery health (second scope cut)

- AC-devops-site-11.1. The engine SHALL follow `docs/delivery-health-model.md`: metrics M1 to M9, configurable weights, per-metric contribution, a partial score at 50% coverage or more, and no score below it.
- AC-devops-site-11.2. Predictions SHALL be labeled estimates with their basis and limitations. Peer values SHALL be labeled "peer-reported" (DH-1).
- AC-devops-site-11.3. If the health score is cut, its screen and navigation entry SHALL be removed, not left as a placeholder.

### R12. Screens

- AC-devops-site-12.1. The site SHALL have Command Center, Deployments, Incidents, Live Investigation, Mesh Network, Delivery Health, Audit Log and Settings (`docs/master-prompt.md` section 9), minus any screen removed by a scope cut.
- AC-devops-site-12.2. Charts SHALL show only real data. No placeholder button, dead link or hardcoded number shown as live.
- AC-devops-site-12.3. The Mesh Network screen SHALL show each peer's identity and published capabilities from its fetched manifest, and highlight message flow only from recorded events.
- AC-devops-site-12.4. Every screen SHALL have loading, empty, error and partial states, keyboard operation and labels (WCAG 2.2 AA target).

### R13. Settings and storage

- AC-devops-site-13.1. Settings SHALL expose the runtime's AI model settings panel for BYOK. Our code SHALL never read, store, log or forward the key (SEC-23).
- AC-devops-site-13.2. Reset demo data SHALL clear every `deliveryos.deliveryos-devops.*` store, reload the seed and write one `reset` audit event.
- AC-devops-site-13.3. Stored state SHALL be versioned, validated on load and replaced by the seed on any failure (SEC-05, SEC-29).

### R14. Temporary peer stubs (Phase 3 only)

- AC-devops-site-14.1. Stubs SHALL exist only in `tests/`. They feed prepared answer texts into the same recorder entry point the agent uses.
- AC-devops-site-14.2. `tools/repo-checks.mjs` SHALL fail if any stub file or stub text is reachable from the deployed bundle.

## Open items

| ID | Item | Label |
| --- | --- | --- |
| DV-O1 | Effect of `website_compose_peer_request`. `docs/architecture.md` section 5 says `write` (it records a pending request). `.kiro/steering/agent-development-guidelines.md` section 4 says "A read action ... mints the ids". Proposal: `write`, because it changes visible page state, and update the steering line. | DECIDED 2026-12-18: `write` (decision DV-D4); steering line updated |
| A-1 to A-5 | Relay faithfulness, trace error fields, recorder skipping, consent visibility, the irreversible dialog | UNKNOWN or UNVERIFIED (`docs/architecture.md` section 13) |
