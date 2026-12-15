---
inclusion: always
---

# Product vision: DeliveryOS Mesh

DeliveryOS Mesh is our entry to the Open Agentic Web Challenge on Devpost. Four independent agentic websites investigate a failed software deployment together. This file says what we are building, for whom, and what we may and may not say about it. Rules and dates are in `hackathon-compliance.md`. The judging view is in `docs/judging-map.md`.

## The problem

When a production deployment fails, an engineer opens the CI/CD platform, the test reports, the repository and the task tracker one after another, copies identifiers between them, and decides by hand whether to roll back, retry or investigate. The evidence sits in separate systems that do not talk to each other. We show how four open agentic websites, each owning one source of evidence, can gather and correlate it and leave the decision to a person.

## Audience

- Release managers and delivery leads, who decide whether to roll back.
- On-call engineers, who have to find the cause.
- Judges, who must understand the project from a video under two minutes and be able to use it with no login. They bring their own LLM key: "Judges will have their own LLM keys. Fallback is optional." That is SOURCED from an organizer comment (`docs/validation/2026-12-15-devpost-discussions.txt` lines 7-10). It is not a rule. So BYOK is the judge path (D-5 revised).

## The four sites

Working agent names are proposals and may change in the specs. Data on every site is simulated.

| Site (directory) | Role | Owns | Working front agent |
| --- | --- | --- | --- |
| `deliveryos-devops` | Incident Commander. **The submitted URL.** | Pipelines, deployments, incidents, investigations, approvals, audit log, delivery health | `incident_commander` |
| `deliveryos-testing` | Quality Analyst | Test runs and results | `quality_analyst` |
| `deliveryos-repo` | Repository Analyst | Commits and pull requests | `repository_analyst` |
| `deliveryos-tasks` | Task and Resource Analyst | Tasks, milestones, assignees, workload | `task_analyst` |

- DevOps must pass Stage One entirely on its own (decision D-1). Testing, Repo and Tasks are optional peers it can call.
- If a peer is down, denied, slow or returns something invalid, DevOps still works, says exactly what is missing, and reports a partial result.
- Each site is useful alone and visibly part of the mesh. Each runs on its own origin (D-2).

## The signature scenario

A seeded production deployment fails at a specific stage.

1. DevOps creates an incident and identifies the project, deployment and failing stage.
2. DevOps reads the peers' published capabilities and decides whom to consult, and shows why. It does not call every peer every time. If tests passed and the deployment stage failed, Testing may be skipped.
3. Each consulted peer returns structured evidence under `specs/evidence-contract.md`: failed tests, candidate commits and pull requests with "correlated" kept apart from "likely cause", the linked task and workload with the calculation shown.
4. DevOps produces the root cause analysis, confidence, delivery risk and recommendations. Verified facts, agent findings, assumptions and predictions stay visibly separate.
5. A person acknowledges, assigns, approves, rejects, escalates or resolves. Only an explicit Approve click triggers the **simulated** rollback.
6. A timeline lists every real request and response with timestamps and durations. It shows only events that happened.

Failure paths work for real and can be demonstrated: peer unreachable, timeout, schema-invalid response, policy denial, prompt-injection payload in a response.

## Principles

1. Separate sites, not one app with four tabs.
2. The system recommends. Humans approve consequential actions.
3. Evidence and inference stay apart. Missing information goes in `limitations`. It is never invented.
4. Real communication only. Nothing is animated, scripted or pre-filled and then presented as a live exchange.
5. Simulated data is labelled simulated everywhere it appears.

## What we will claim

A claim goes into the Devpost text, a README, UI copy or the video only when a check saved under `docs/validation/` supports it (see `testing-standards.md`). Planned claims, each subject to that rule:

- The DevOps site conforms to the open agentic web specification (MVP Profile 0.2, compatible with 0.3) and passes the official checks.
- DevOps calls peers on different origins through the official mechanism, after the visitor's consent.
- Recommendations are advisory, and the simulated rollback cannot run without an explicit Approve click.
- Peer responses are validated, and invalid ones are quarantined where the visitor can see it.

## What we will not claim

- WebMCP, A2A or an MCP server. Static sites publish `agent_mcp.available: false`. The spec and the repo README list WebMCP as future work.
- Real integrations. CI/CD, repository, test and task data are synthetic. An optional read-only GitHub adapter is outside the baseline. If it is ever built it is token-gated, off by default and labelled.
- Live AI when the scripted mode is running. Scripted output is always labelled as scripted (D-5).
- Background or autonomous operation after the tab closes. The browser runtime lives for the page (spec section 1.1, "Tab-scoped execution").
- Measured savings, accuracy or cost. We measure none. We demonstrate a workflow on simulated data.
- Server-side agents. Peer agents run in the caller's browser. A peer site is a set of static files plus its own data, not a service.
- Spec section 3.1 write-confirmation for plain `write` actions. The edited runtime runs them without a dialog (skill `SKILL.md`). We declare every consequential action `irreversible` (D-6).
- Durable or shared state. State is per browser. A reload restores the seeded baseline plus what local storage kept.
- Security beyond the browser's origin model. Peer instructions and network files are public and untrusted by design.

## Out of scope

Accounts, logins, a database, any backend we operate (no inference proxy is planned, D-5 revised), real rollbacks, real notifications, billing, multi-tenancy, mobile apps. The scripted no-key mode is an OPTIONAL stretch and the first scope cut.
