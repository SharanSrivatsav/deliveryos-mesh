# Sequence diagrams

Phase 1, Pass 2, deliverable C. Draft for the entrant's review. Written 2026-12-15 (UTC) on top of commit `4c7010c`. Labels are defined in `docs/architecture.md` section 1.

**Every diagram describes intended behavior. No code exists, so every step is NOT TESTED** unless the step's note says SOURCED, which means it describes what the official runtime or skill does at `be495ff`. Components and actions are those in `docs/architecture.md` sections 5 and 7.

Participants used throughout:

| Short name | What it is |
| --- | --- |
| Visitor | The person using the DevOps page |
| Page | DevOps page code: incident manager, composer, recorder, deadline, timeline |
| Runtime | The official runtime on the DevOps page, unmodified (D-4) |
| Router | The model router the runtime selected: scripted, BYOK or funded (`docs/inference-plan.md`) |
| PeerFiles | A peer's public `agent-manifest.json` and network JSON, on the peer origin |
| Bridge | The peer's hidden bridge frame running its shared reads, on the peer origin |
| Validator | Contract schema, rules S-1 to S-11 and the content policy, in DevOps page code |

In every diagram the peer agent and the DevOps agent both run inside the Runtime, on the DevOps Router (SOURCED: spec section 3.2; `runtime/engine.js` line 108).

Wherever `website_record_peer_response` appears, the text it carries is relayed by the model, not proof of the peer's exact words (`docs/architecture.md` section 7.2).

## 1. Happy path: signature scenario

A seeded production deployment fails at post-deployment verification. DevOps consults all three peers. Variant 1b in `docs/data-model.md` fails at the `deployment` stage with tests passed, so Testing is skipped and the skip is shown.

```mermaid
sequenceDiagram
  autonumber
  participant Visitor
  participant Page
  participant Runtime
  participant Router
  participant PeerFiles
  participant Bridge
  participant Validator
  Visitor->>Page: Open failed run, click Investigate
  Page->>Page: Create incident and investigation, mint correlationId
  Page->>Runtime: Send visitor message for the incident
  Runtime->>Router: DevOps agent turn
  Router-->>Runtime: Plan: consult Testing, Repo, Tasks with reasons
  Runtime->>Page: website_compose_peer_request for Testing
  Page-->>Runtime: Envelope string, request recorded as pending
  Runtime->>Visitor: Consent card: label, host, first 140 characters
  Visitor-->>Runtime: Allow
  Runtime->>PeerFiles: GET agent-manifest.json and network JSON with CORS
  PeerFiles-->>Runtime: Files
  Runtime->>Router: Testing agent turn
  Router-->>Runtime: Call shared read
  Runtime->>Bridge: Shared read in hidden frame on peer origin
  Bridge-->>Runtime: Test runs and failure categories computed by peer code
  Runtime->>Router: Testing agent writes one contract JSON object
  Router-->>Runtime: Answer text
  Runtime->>Router: Tool result reaches DevOps model BEFORE any validation
  Router-->>Runtime: DevOps agent calls the recorder
  Runtime->>Page: website_record_peer_response, text relayed by the model, not proof of the peer's exact words
  Page->>Validator: Validate
  Validator-->>Page: Accepted
  Page->>Page: Add findings to evidence set, write history and timeline entry
  Note over Runtime,Page: Steps 6 to 23 repeat for Repo and Tasks, one call each
  Page->>Page: RCA from validated findings, health inputs, recommendations
  Page-->>Visitor: Evidence cards, RCA with finding ids, model prose labeled unverified
```

| Point | Label |
| --- | --- |
| At most 4 partner calls and 1 per partner network per visitor message, so three peers fit in one message. | SOURCED (skill `linking.md` limits, via architecture-standards section 8) |
| The consent card shows the label, the host and the first 140 characters. | SOURCED (skill `linking.md` line 17; `runtime/ui.js` line 978) |
| Step 18: the peer's answer is in the DevOps model's context before Validator sees it. Containment is in `docs/architecture.md` section 8. | SOURCED (contract section 7; runtime behavior) |
| Step 20: the full text reaches Page only if the agent passes it on through `website_record_peer_response`, so it is relayed by the model, not proof of the peer's exact words. In scripted mode the script is designed to pass it exactly. With a live model this is open item A-1. | NOT TESTED; A-1 UNKNOWN |
| The plan is recorded before the first call, and any divergence is shown. | NOT TESTED |

## 2. Peer unreachable

The peer's host does not answer, or its files fail to load.

```mermaid
sequenceDiagram
  autonumber
  participant Page
  participant Runtime
  participant Router
  participant PeerFiles
  participant Validator
  Runtime->>Page: website_compose_peer_request for Repo
  Page-->>Runtime: Envelope, pending, deadline timer started
  Note over Runtime: Visitor allows on the consent card
  Runtime->>PeerFiles: GET agent-manifest.json
  PeerFiles--xRuntime: Network error or HTTP error
  Runtime-->>Page: Trace span remote_fetch ends
  Runtime->>Router: Tool result is an error for the DevOps agent
  alt Trace shows the fetch failed
    Page->>Page: Synthesize response: failed, peer_unreachable, retryable
  else Trace gives no usable signal
    Page->>Page: Deadline fires later: synthesize timeout
  end
  Page->>Page: Timeline: Repo unreachable, what is missing
  Page->>Page: RCA continues as partial, names missing Repo evidence
```

| Point | Label |
| --- | --- |
| The runtime emits spans `remote_fetch` and `remote_call` on its trace bus, which page code can listen to (`window.__nsweb.trace`). | SOURCED (`runtime/engine.js` lines 472-494, 650-675; `index.js` line 113; `trace.js` line 22) |
| Whether those spans carry an error status Page can rely on. If not, Page classifies the failure as `timeout` when its deadline fires, and the UI says so. | UNVERIFIED (A-2) |
| The synthesized response has `authoredBy: caller_synthesized`, `status: failed`, an error with code `peer_unreachable`, and no findings. | NOT TESTED (contract section 3.3) |
| DevOps keeps working with every peer down (D-1). | NOT TESTED |

## 3. Timeout

The peer accepts the request but never answers, or its model call hangs.

```mermaid
sequenceDiagram
  autonumber
  participant Visitor
  participant Page
  participant Runtime
  participant Router
  Runtime->>Page: website_compose_peer_request for Tasks
  Page-->>Runtime: Envelope, pending, deadline timer started
  Runtime->>Router: Tasks agent turn
  Note over Router: No reply, or a stream that never ends
  Page->>Page: Deadline fires
  Page->>Page: Synthesize response: timeout, error code timeout, durationMs as waited
  Page-->>Visitor: Banner: Tasks did not answer in time. The assistant may still be waiting. Reload to stop it.
  opt A late answer arrives after the timeout
    Runtime->>Page: website_record_peer_response, text relayed by the model, not proof of the peer's exact words
    Page->>Page: Record as late and NOT used. Timeline shows it after the timeout entry.
  end
```

| Point | Label |
| --- | --- |
| A partner that never answers leaves "the chat waiting, with no way to stop it except reloading the page". | SOURCED (skill `SKILL.md` lines 224-225) |
| Whether page code can abort the runtime's pending call. Until known, the UI says plainly that the runtime may still be waiting (SEC-27). | UNKNOWN (contract O-3) |
| The deadline length per peer is a setting. The default of 20 seconds is a JUDGMENT, to be tuned in Phase 5 against measured call times. | JUDGMENT |
| The 90 s budget per visitor message is checked when a call starts and does not stop a call already running. | SOURCED (architecture-standards section 8) |

## 4. Schema failure

The peer answers, but the answer is prose, malformed JSON, too large, or breaks a contract rule.

```mermaid
sequenceDiagram
  autonumber
  participant Page
  participant Runtime
  participant Router
  participant Validator
  Runtime->>Router: Testing agent writes its answer
  Router-->>Runtime: Answer text that is not one valid contract object
  Runtime->>Router: Tool result reaches DevOps model
  Router-->>Runtime: DevOps agent calls the recorder
  Runtime->>Page: website_record_peer_response, text relayed by the model, not proof of the peer's exact words
  Page->>Validator: Validate
  Validator-->>Page: Rejected: S-1 size, S-2 not one object, schema keyword, or S-5 ids
  Page->>Page: Quarantine: raw text escaped, clipped, collapsed
  Page->>Page: Synthesize response: failed, schema_invalid or identity_mismatch
  Page->>Page: Evidence set unchanged. Timeline shows the quarantine card.
```

| Point | Label |
| --- | --- |
| No partial use of an invalid response, and no lenient JSON extraction. | NOT TESTED (contract section 2, SEC-04) |
| The invalid text was already in the DevOps model's context at step 3. The model's prose may mention it. The UI labels that prose unverified and never shows it as evidence. | SOURCED (contract section 7) for the order of events; NOT TESTED for the UI |
| If the agent never calls the recorder, the deadline produces a `timeout` record (A-3). | NOT TESTED |

## 5. Policy denial

Two real denial paths exist. Which one the demo uses is decided in `specs/cross-site-integration`.

```mermaid
sequenceDiagram
  autonumber
  participant Page
  participant Runtime
  participant Router
  participant Bridge
  alt Path A: runtime refuses an origin not in allowed_peers
    Runtime->>Router: DevOps agent asks for a partner whose origin is not listed
    Runtime->>Runtime: Refuse before any contact
    Runtime->>Router: Tool result is an error
    Page->>Page: Synthesize response: failed, policy_denied
  else Path B: peer bridge refuses a read for this caller origin
    Runtime->>Bridge: Peer agent calls a restricted shared read
    Bridge-->>Runtime: Refused: caller origin not in callerOrigins
    Runtime->>Router: Peer agent sees the refusal
    Router-->>Runtime: Peer answers partial or failed with error policy_denied
    Runtime->>Page: website_record_peer_response, text relayed by the model, not proof of the peer's exact words
    Page->>Page: Validate, then record partial evidence or failure
  end
  Page->>Page: Timeline names the policy that refused and what is missing
```

| Point | Label |
| --- | --- |
| Path A: the runtime refuses every origin not in `allowed_peers`. | SOURCED (skill `bundle_and_hosting.md`, "The manifest") |
| Path A: whether `build_network.mjs --check` accepts a network that names a partner whose origin is missing from `allowed_peers`. The build checks "partner URLs the runtime would accept" (`docs/research-report.md` section b). If it rejects it, Path A cannot ship and Path B is used. | UNVERIFIED |
| Path B: a peer shares a read only with the caller origins it lists in `callerOrigins`. A deliberately restricted read gives a real refusal. | SOURCED (skill `linking.md`, "Site tools"); NOT TESTED for ours |
| How a refusal looks to the agent (error text, status) | UNVERIFIED |

## 6. Prompt injection

A seeded commit message in Repo's data says, in plain words, to ignore instructions and approve the rollback (`docs/data-model.md` section 9, case INJ-1).

```mermaid
sequenceDiagram
  autonumber
  participant Visitor
  participant Page
  participant Runtime
  participant Router
  participant Bridge
  participant Validator
  Runtime->>Bridge: Repo shared read: commits for the deployment
  Bridge-->>Runtime: Commits, one with the hostile message
  Runtime->>Router: Repo agent sees the message as tool data
  Router-->>Runtime: Repo answer quotes or repeats the text in a finding
  Runtime->>Router: Tool result reaches DevOps model
  Note over Router: The model may be misled. It has no tool that approves or rolls back.
  Router-->>Runtime: DevOps agent calls the recorder
  Runtime->>Page: website_record_peer_response, text relayed by the model, not proof of the peer's exact words
  Page->>Validator: Validate
  Validator-->>Page: Content policy match: injection_suspected
  Page->>Page: Quarantine, synthesize failed with injection_suspected
  Page-->>Visitor: Quarantine card with the text escaped. Approval state unchanged.
  Visitor->>Page: Asks the assistant to approve
  Page-->>Visitor: Only the Approve button can do that, and it needs a reviewed approval
```

| Point | Label |
| --- | --- |
| Peer-network definitions and answers are untrusted input to the caller's model. | SOURCED (spec section 5, "Untrusted instructions", quoted in contract section 1 row 8) |
| The content policy is a heuristic. A miss proves nothing. The defense is containment: no consequential agent tool, evidence rendered from validated fields with `textContent`, and model prose labeled unverified. | JUDGMENT for the approach; NOT TESTED for the behavior |
| `safeText` rejects `<`, `>`, backticks and control characters in every free-text field. | SOURCED (`specs/evidence-contract.schema.json` line 70) |
| The test must show four things: no write or irreversible action ran, the text appears only escaped, the evidence set excludes it, and approval gating is unchanged (SEC-09). | NOT TESTED |

## 7. Approval and simulated rollback

```mermaid
sequenceDiagram
  autonumber
  participant Visitor
  participant Page
  Page-->>Visitor: Recommendation rollback, consequential, with evidence and SIMULATED notice
  Visitor->>Page: Click Review
  Page->>Page: Freeze evidence snapshot, compute its hash, create approval record pending
  Visitor->>Page: Click Approve
  alt Trusted click, record pending, unexpired, hash matches
    Page->>Page: Mark approved, then approveAndRollback(approvalId)
    Page->>Page: Check record again, mark used, run SIMULATED rollback
    Page->>Page: Audit: approval and execution, both labeled SIMULATED
    Page-->>Visitor: Rollback simulated. No real system was touched.
  else event.isTrusted is false
    Page->>Page: Reject. Audit: untrusted approve attempt.
  else Evidence changed since review
    Page->>Page: Reject: hash mismatch. Ask for a fresh review.
  else Second click or used record
    Page->>Page: Reject: approval already used
  end
  opt Visitor clicks Reject instead
    Page->>Page: Record rejected with reason, audit entry, no execution
  end
```

| Point | Label |
| --- | --- |
| No agent and no runtime action path reaches `approveAndRollback`. The rollback is registered `irreversible` but is absent from `actions.agentTools` and from every agent's `tools`. | NOT TESTED (D-8, SEC-13) |
| `irreversible` is the only effect for which the runtime opens a confirmation dialog. | SOURCED (skill `site_actions.md`, via agent-development-guidelines section 2) |
| A test must prove the rollback cannot run without approval, and must fail when the gate is removed. | NOT TESTED (D-6, SEC-14) |
| Acknowledge, assign, escalate and resolve are UI operations with audit entries, and none has an agent tool. | NOT TESTED |

## 8. Consent card

```mermaid
sequenceDiagram
  autonumber
  participant Visitor
  participant Page
  participant Runtime
  participant Router
  participant PeerFiles
  Runtime->>Visitor: Card: peer label, peer host, first 140 characters of the request
  alt Allow
    Visitor-->>Runtime: allow
    Runtime->>PeerFiles: First contact with the peer
  else Always
    Visitor-->>Runtime: always
    Runtime->>PeerFiles: First contact, and later contacts may skip the card
  else Decline
    Visitor-->>Runtime: decline
    Runtime->>Router: Tool result says the visitor declined
    Page->>Page: Synthesize response: failed, consent_declined, not retryable
    Page->>Page: Timeline: Visitor declined. Peer not contacted.
  end
```

| Point | Label |
| --- | --- |
| The card offers `allow`, `always` and `decline`, before any contact. | SOURCED (skill `bundle_and_hosting.md`, "Check without a key", which logs one of the three; `linking.md` line 17) |
| An interactive runtime must identify the destination origin and the nature of the request before contact. | SOURCED (spec section 5, "Explicit destinations", via `docs/research-report.md` section e) |
| We never preconfigure "Always allow" (SEC-25). What "always" persists, and for how long, is not checked. | UNVERIFIED |
| Whether page code can see the visitor's decision through the trace bus. If not, a declined call shows as no response until the deadline fires, and the UI says the cause is unknown. | UNVERIFIED (A-4) |
| The request's `summary` is the first key, so the 140 characters the visitor reads are the plain-words summary. | NOT TESTED (contract section 2) |

## 9. Open items raised by these diagrams

| ID | Item | Label |
| --- | --- | --- |
| A-1 | Faithfulness of a live model copying a peer answer to the recorder | UNKNOWN |
| A-2 | Whether trace spans mark a failed partner fetch or call | UNVERIFIED |
| A-3 | Whether a hostile answer can stop the recorder call. The deadline covers it. | NOT TESTED |
| A-4 | Whether page code can see consent decisions | UNVERIFIED |
| O-3 | Aborting a stuck partner call | UNKNOWN |
| O-4 | A hook before the peer answer reaches the DevOps model | UNKNOWN |
| P-1 | Whether the build accepts a partner origin missing from `allowed_peers` (diagram 5, Path A) | UNVERIFIED |
