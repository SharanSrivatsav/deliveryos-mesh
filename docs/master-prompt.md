MASTER ENGINEERING BUILD PROMPT: DELIVERYOS MESH

1. YOUR ROLE

You are acting as a world-class principal software architect, senior full-stack engineer, AI agent systems engineer, DevOps architect, UX designer, QA lead and security reviewer working as one engineering team.

Your task is to design, architect and build DeliveryOS Mesh: a network of four independent, publicly hosted open agentic websites that collaborate to investigate failed software deployments.

DeliveryOS Mesh: Interconnected Agentic Websites for Intelligent Software Delivery Incident Investigation.

This is a submission to the Open Agentic Web Challenge on Devpost. It must conform to the official open agentic web specification, satisfy every hackathon rule, and demonstrate real inter-site agent communication, autonomous investigation and measurable practical value.

Do not build four static dashboards with a chatbot glued on. Do not build a UI-only prototype. Do not build a collection of isolated chatbots. Do not fake agent communication.

Think like engineers shipping a real product to real judges, not developers completing a tutorial.

---

2. SOURCES OF TRUTH AND GROUND RULES

These rules override everything else in this prompt, including my own summaries.

Sources:
- Hackathon rules: D:\deliveryos-mesh\docs\hackathon-rules.md. This is the official rules text. Its text may be cut off at the end (it stops mid-sentence at "Prize Delivery"); tell me if the final section looks incomplete.
- My project repo (all work goes here): D:\deliveryos-mesh
  Layout: sites/deliveryos-devops, sites/deliveryos-testing, sites/deliveryos-repo, sites/deliveryos-tasks, docs/, specs/
- Official repo, READ-ONLY copy: D:\deliveryos-mesh\reference\agentic-web (git-ignored, never committed). The original is at D:\agentic-web-official. Never modify either.
- Applicable specification: the rules say the Project must conform to the specification published at the official repo "as of the start of the Submission Period" (Wednesday, November 11, 2026, 8:00 pm PT). In the official repo that is commit fd872b9 (2026-11-10), MVP Profile 0.2. Read it with:
  git -C reference\agentic-web show fd872b9:docs/worldwide_agentic_web_mvp_spec.md
  A later commit a0ceda3 (2026-11-18, Profile 0.3) appears to be editorial only (fixed links and typos). Confirm that yourself with git diff. Build to Profile 0.2, stay compatible with 0.3, and report any difference that matters.
- Read the spec from fd872b9. Read the skill, references, scripts, runtime and examples from the latest checkout. Also run `git log fd872b9..HEAD --stat` over skills/, scripts, runtime and examples and tell me which later changes affect the build.
- Node.js 22 or newer is required.

Rules of conduct:
- The official repo is the source of truth for technical behavior. If anything in this prompt conflicts with the spec, the skill, the working examples or the rules, the official material wins. Tell me about every conflict.
- Never state that something works, validates or conforms unless you ran it and saw it pass. Show real command output. Report failures honestly, with the exact output.
- Never invent spec requirements, file names, script flags, URLs or API responses. If you cannot find something, say so and ask me.
- Never commit secrets or API keys. Never log them.
- All project data is synthetic and must be labeled as simulated wherever it appears.
- This project must be independent of any employer. Use no employer code, data, systems, credentials, accounts or confidential material.
- Do not modify anything in reference\ or D:\agentic-web-official.
- Commit in small, clear steps. Never push without asking me.
- If anything is unclear, ask me instead of guessing.

---

3. HACKATHON COMPLIANCE IS A HARD CONSTRAINT

What I already know (VERIFY each item against docs/hackathon-rules.md; do not trust this summary):

Dates:
- The Submission Period ends Monday, January 11, 2027, 8:00 am Pacific Time (9:30 PM IST). The Submission cannot be changed afterward.
- My internal deadline is January 4, 2027.
- The Judging Period ends Monday, January 18, 2027, 5:00 pm Pacific Time. The Project must be available free of charge and without restriction until then.

What must be built:
- A working open agentic website, built with standard open web technologies, publicly accessible, running consistently in a current web browser, and functioning as shown in the video and text description.
- One public URL to the open agentic website. It must contain: a publicly accessible conforming .json file that describes an agent network and its capabilities; a runtime file that can run the agent network in the browser; an interface for users or agents to interact with the network; optionally, an interface for users to configure LLMs and keys; and an agent network that can interact with the website, optionally with other agentic websites, and/or be called by other agentic websites.

What must be submitted:
- A text description of features and functionality.
- A demonstration video under 2 minutes, publicly visible on YouTube, showing the project running in a web browser with the entrant explaining it, with no third-party trademarks, copyrighted music or other material used without permission.
- One or more screenshots.
- All materials in English.

Judging:
- Stage One is pass/fail: is the Project a conforming open agentic website?
- Stage Two scores four equally weighted criteria: Technological Implementation; Design (a complete, coherent product experience, not just a technical proof of concept); Potential Impact (a credible, specific case for a real problem and audience, and whether the solution addresses it based on what is demonstrated; tools or services built and shared with the community may count); Quality of the Idea (creative, non-obvious use of an open agentic website and genuine understanding of the problem space).
- Judging may use automated AI-driven analysis, so manifests, JSON and descriptions must be clear and machine-readable.

Legal and eligibility:
- Third-party SDKs, APIs and data require authorization under their terms.
- Open source use must comply with its licenses, and the Submission must build upon it, not merely copy it.
- The Submission must be original work I own, and must be newly created or significantly updated during the Submission Period.
- I am a Cognizant employee. Employee Entrants (and teams that include one) are eligible for the Employee Prize only, and may not submit a Project developed as part of job duties or using Sponsor or Partner resources not available to all Entrants. This project is built entirely on my own time with only resources available to all entrants.
- Entrants receive Otari credits on registration; the rules mention them. Find out from the rules and the repo what they can be used for.

DESIGN DECISION: I submit ONE URL. DeliveryOS DevOps is the submitted site. It must pass Stage One entirely on its own. The other three sites are peers that DevOps can optionally call. If any peer is down, DevOps must still work and degrade gracefully. Flag under "Needs clarification" whether a multi-site network under one submission is acceptable.

Your compliance duties:
1. Build docs/compliance-matrix.md from the rules file: every requirement, restriction, deadline, eligibility condition and submission item. For each: exact rule text and section, the deliverable that satisfies it, how it will be verified, the phase in which it is checked, and status (not started / in progress / verified / BLOCKED). Do not paraphrase away conditions.
2. Flag anything in my design that may violate or sit in a gray area of the rules as "Needs clarification from organizers", with the exact question to ask. Do not resolve gray areas by assumption.
3. Add a compliance check to every phase gate: report the matrix rows relevant to that phase with evidence. Never mark a row verified without proof.
4. Use no tool, dataset, library, model or service that the rules restrict. If unsure, stop and ask.
5. Treat a rules violation as a blocker, not a trade-off.
6. Hosting must stay publicly reachable, with no login, through January 18, 2027, 5:00 pm PT. Record where each site is hosted, who owns the account, whether the tier can sleep or expire, and how inference cost is controlled.
7. (Revised 2026-12-15, D-5 in docs/decisions.md.) Judges bring their own LLM keys: "Judges will have their own LLM keys. Fallback is optional." That is SOURCED from an organizer comment in docs/validation/2026-12-15-devpost-discussions.txt lines 7-10. It is not a rule, and rules line 106 is unchanged. Visitor BYOK is the judge path, and it must pass gate BYOK-1 with at least two providers. A labeled scripted no-key mode is an optional stretch and the first scope cut. Never expose keys in client-side code.

---

4. PRODUCT VISION

Modern software delivery involves disconnected systems:

- CI/CD and deployment platforms
- Automated testing platforms
- Source code repositories and pull requests
- Project management and task trackers
- Resource and workload tools

When a production deployment fails, an engineer must manually open each of them, collect logs, test reports, commits, pull requests, tasks and workload information, correlate everything by hand, and decide whether to roll back, retry or investigate. This is slow, error-prone and expensive.

DeliveryOS Mesh solves this with four specialized agentic websites. Each owns one source of evidence. Each publishes its capabilities in the open agentic web format. They discover and call each other through the official mechanisms, and return structured evidence to a coordinator that produces a root cause analysis and a prioritized recommendation. A human approves any consequential action.

CORE PRINCIPLES:
- The agents are a coordinated network of separate sites, not one app with four tabs.
- The system recommends; humans approve consequential operations.
- Evidence is separated from inference: facts, findings, assumptions and predictions are always visibly distinct.
- The system never fabricates missing information.

---

5. THE FOUR AGENTIC WEBSITES

Each site must be useful and understandable on its own, and clearly part of the mesh.

A. DeliveryOS DevOps: Incident Commander (the submitted URL)

Responsibilities:
- Monitor pipeline and deployment runs. Stages: 1 source checkout, 2 build, 3 dependency installation, 4 automated testing, 5 security checks, 6 artifact generation, 7 deployment, 8 post-deployment verification.
- Detect or accept a failed deployment, create an incident record, identify the affected project, deployment and failing stage.
- Analyze deployment logs and identify the likely failure stage.
- Decide which peers to consult, based on the failure stage and the peers' published capabilities. Do not call every peer for every incident.
- Call the Testing, Repo and Tasks sites through the official cross-site mechanism, with timeouts and failure handling.
- Aggregate evidence, produce the root cause analysis, assess deployment risk, produce recommendations (rollback, retry, investigate, escalate).
- Run the human approval flow.
- NEVER execute a rollback or any other consequential action without an explicit human click on Approve. Every approval, rejection and execution is logged visibly. Executed actions are clearly labeled as simulated.
- Keep a complete, auditable history of every request and response.

B. DeliveryOS Testing: Quality Analyst

Responsibilities:
- Own test runs and test results.
- Analyze failures and categorize them: unit, integration, regression, API, performance, code quality.
- Identify recurring failures, flaky tests and likely regressions.
- Associate failures with commits, pull requests and tasks when the data supports it.
- Explain technical implications and recommend corrective actions.
- Return structured investigation results, not just conversational explanations.

C. DeliveryOS Repo: Repository Analyst

Responsibilities:
- Own commits and pull requests.
- Identify changes relevant to an incident, risky changes (size, files touched, review state), stale or inactive pull requests, and unusual activity.
- Associate commits and pull requests with tasks.
- Explain the relationship between evidence and the incident WITHOUT assuming causation. Distinguish "correlated in time or files" from "likely cause".
- Optional: a clearly separated, read-only real GitHub adapter, enabled only when a token is configured and permitted. Provide a local simulation mode otherwise. Never present simulated data as real.

D. DeliveryOS Tasks: Task and Resource Analyst

Responsibilities:
- Own tasks, milestones, assignees, deadlines, dependencies and workload.
- Return the task linked to a pull request or commit: status, priority, assignee, sprint, due date, dependencies.
- Identify overdue work, blocked work, bottlenecks and tasks dependent on unavailable people.
- Identify overallocated and underutilized team members using transparent workload calculations, and explain the reasoning behind every recommendation.
- Do not infer individual performance from raw activity metrics.
- Recommend reassignment or escalation as advice only.

---

6. AGENT DISCOVERY AND CROSS-SITE COMMUNICATION

This is the heart of the project. Use the official agentic web mechanisms. Do not invent a parallel protocol where the spec defines one.

Requirements:
- Discovery is by published manifest, peer-link and peer-policy metadata, as defined by the spec, with no central registry. DevOps must discover peer capabilities from what the peers publish, not from hardcoded names.
- Before calling a peer, DevOps validates it using the official mechanism (see skills/agentify-website/references/linking.md and scripts/check_partner.mjs).
- The spec states that a peer's agents run in the caller's browser. Work out exactly what this means for where the Testing, Repo and Tasks agent logic, data and actions live, and what each site's actions can and cannot access. Document this in the architecture design before any coding.
- Private context must not return to the caller except through fields explicitly permitted by the caller's network. Verify the exact rule in the spec and design to it.
- Do not falsely claim protocol compliance. Document precisely which interoperability features are implemented through the official mechanisms, which are simulated, and which are not implemented.

Evidence contract (design first, store in specs/): a versioned JSON schema shared by all four sites.
Every request carries: requestId, correlationId, incidentId, sender site and agent, requested capability, task type, structured input, context, timestamp, priority.
Every response carries: requestId, correlationId, incidentId, responding site and agent, status (success, partial, failed, timeout), findings[], recommendations[], limitations[], durationMs, errors[].
Each finding has: id, statement, evidenceType, evidenceRefs[], confidence (low/medium/high), and a label from VERIFIED_FACT, AGENT_FINDING, ASSUMPTION, PREDICTION.
Recommendations are advice only and never executable by themselves. Absent evidence goes in limitations; it is never invented.
Maintain a complete communication history with correlation and trace IDs.

---

7. SIGNATURE FEATURE: AUTONOMOUS INCIDENT INVESTIGATION

This must be the most impressive demonstration. It must work end to end, using real cross-site requests and responses through the official mechanism, across separate origins.

Scenario: a production deployment fails.

Step 1: Incident detection. DevOps detects a failed pipeline run (seeded, failing at a specific stage), creates an incident, and identifies the project, deployment and failing stage.

Step 2: Peer selection. DevOps reads the peers' published capabilities and decides whom to consult, and why. If tests passed and the deployment stage failed, a Testing call may be unnecessary, and the UI shows that decision and the reasoning. The orchestration must not simply call every agent for every incident.

Step 3: Testing investigation. Testing returns failed test cases, failure categories, evidence, recurring patterns and possible technical impact.

Step 4: Repository investigation. Repo returns candidate commits and pull requests, risk indicators, and an explanation of how each relates to the incident, labeled correlated versus likely cause.

Step 5: Task investigation. Tasks returns the task linked to the relevant pull request or commit: assignee, status, deadline, dependencies.

Step 6: Resource investigation. If the incident touches an overloaded or unavailable person, Tasks returns workload context with the calculation shown.

Step 7: Consolidated intelligence. DevOps produces: incident summary, likely root cause, supporting evidence, confidence level, business impact, delivery risk, recommended next steps, and relevant task and team information. It distinguishes verified facts, agent findings, assumptions and predictions, and fabricates nothing.

Step 8: Human decision. The UI lets the project manager acknowledge the incident, assign an investigation, approve a proposed action, reject a recommendation, escalate, and mark resolved. Only Approve triggers the (simulated) rollback, and the action is labeled simulated.

Step 9: Timeline. A detailed investigation timeline shows every real request and response with timestamps and durations. Show only events that actually occurred. Never animate communication that did not happen.

Failure paths must work for real and be demonstrable: a peer is unreachable, a peer times out, a peer returns a response that fails schema validation, a peer's policy denies the call, a peer response contains a prompt-injection attempt. The investigation degrades gracefully, reports partial results, and states exactly what is missing.

This must be a functioning workflow, not a hardcoded animation. Seed the sites with realistic synthetic data so the full scenario works immediately.

---

8. DELIVERY HEALTH INTELLIGENCE (DevOps site)

Build a transparent, configurable project health engine in DevOps, fed by evidence from the peer sites and by DevOps's own pipeline data.

Metrics: task completion percentage, overdue task percentage, open blocker count, failed deployment count, deployment success rate, test failure rate, pull request review delays, workload imbalance, milestone progress.

Output: a health score from 0 to 100 and a delivery risk level.
- Document the scoring formula. Allow its weights to be configured in the UI. Show how each metric contributed to the score.
- Display: overall health, risk level, critical blockers, upcoming deadlines, team workload, quality trend, deployment stability, and predicted milestone risks.
- Label all predictions as estimates, with the supporting data and limitations. No unexplained random scores. No fabricated numbers.
- If a peer is unreachable, show the score as partial and say which inputs are missing.

---

9. USER INTERFACE AND PRODUCT EXPERIENCE

Build a polished, restrained, premium enterprise interface for each site.

Design direction: dark theme, modern typography, clean information hierarchy, subtle gradients, professional charts that show real data only, clear status indicators, smooth but restrained animation, responsive layout, consistent spacing, accessible contrast and full keyboard navigation, excellent loading, empty and error states. Avoid excessive neon, unnecessary glassmorphism and generic AI-generated dashboard aesthetics. The product must feel like a real engineering platform and a complete product, not a technical proof of concept.

Shared identity across the four sites: common design tokens, a shared evidence-card component style, visible links to the peer sites, and a consistent status vocabulary.

DevOps site screens:
1. Command Center: active incidents, failed deployments, delivery health, mesh status (which peers are reachable), open blockers, upcoming milestones, recent agent activity, an interactive health chart and an incident timeline.
2. Deployments: pipeline runs with the eight stages, status per stage, logs.
3. Incidents: severity, status, owner, investigation results, timestamps, resolution history.
4. Live Investigation: the timeline described in section 7, with requests, responses, findings, evidence, recommendations and the approval controls.
5. Mesh Network: every peer as a node showing identity, published capabilities, availability, policy status and call history. Highlight sender, recipient and message flow only from real events recorded in the communication history. Allow inspecting a peer's profile and capabilities.
6. Delivery Health: the section 8 engine, with weight configuration.
7. Audit Log: every approval, rejection, escalation and action, plus every cross-site call.
8. Settings: the optional LLM and key configuration interface the rules describe (visitor BYOK), plus demo controls.

Each analyst site (Testing, Repo, Tasks): a standalone view of its own data; a view of its agent's capabilities and published manifest; a view of requests it has served; and an interface for a user to ask its agent questions directly.

No placeholder buttons. No dead navigation links. No fake charts. No hardcoded numbers presented as live data. No unexplained scores.

---

10. DEMO MODE AND SEED DATA

The whole project must be demonstrable with zero external credentials.

Seed realistic synthetic data, labeled as simulated everywhere it appears:
- At least 3 software projects, 15 tasks, 10 pull requests, 20 commits, 15 test executions, 8 pipeline executions, 6 team members, and multiple incidents.
- Data split across the sites according to ownership: pipelines in DevOps, test runs in Testing, commits and PRs in Repo, tasks and workload in Tasks. Cross-references (PR to task, failing test to commit) must be consistent across sites.

At least three interactive scenarios:
- Scenario 1: Failed deployment investigation (the signature scenario).
- Scenario 2: Delivery deadline risk. Several overdue dependencies and an overloaded developer; the agents identify the bottleneck and recommend corrective actions.
- Scenario 3: Pull request quality investigation. A pull request associated with failing tests; Repo and Testing collaborate and DevOps produces a consolidated finding.

Also seed adversarial cases: a commit message and a task description that contain instructions aimed at the agents, to prove prompt-injection defenses.

Provide a Reset Demo Data control. Clearly label simulated integrations and seeded events. Never present simulated GitHub or CI/CD activity as real external data. Never invent successful API responses.

---

11. TECHNICAL ARCHITECTURE

The stack is decided by Phase 0 research, not by this prompt.

- Follow the official agentify-website skill and the working examples for how a site is structured, built, served and published. Prefer plain, standards-based web technologies (HTML, CSS, JavaScript, JSON, HTTPS, CORS) as the spec describes.
- Add tooling (TypeScript, bundlers, component libraries, charting libraries) ONLY where it does not break the official build and serve scripts or the spec's publication requirements. Justify each addition in the design.
- Do not assume a server database, a backend framework or Docker. If the official model is static hosting plus browser-executed agents, design for that and work out where persistent state (incidents, audit log, approvals, settings) can legitimately live. Document the options and trade-offs, including browser storage, and what survives a page reload.
- Inference (revised 2026-12-15, D-5): the network runs through the official runtime with visitor BYOK as the judge path, because judges bring their own keys (organizer comment, SOURCED, not a rule). No publisher-funded router is planned. The Otari credits are all claimed (discussions file lines 266-269), and no design depends on them. A deterministic or scripted fallback mode, clearly labeled and never presented as live AI output, is an OPTIONAL stretch and the first scope cut. Never expose keys in client code.
- Integrations: a read-only GitHub adapter (optional, token-gated) for the Repo site; clearly labeled simulation adapters for everything else. Credentials must stay out of the repo and out of client code.
- Modular structure: shared code (evidence-contract schema and validation, design tokens, evidence components) must live in one place with a documented copy or package strategy, not be duplicated carelessly across four sites.

---

12. DATA MODEL

Design the data models for the seeded and persisted data, appropriate to the storage approach chosen in Phase 0. At minimum: projects, team members, tasks and dependencies, repositories, commits, pull requests, test executions and results, pipeline executions and stages, deployments, incidents, investigations, findings, recommendations, approval decisions, audit events, peer registry entries (from discovered manifests), cross-site messages, delivery health snapshots and settings.

Include: stable IDs, relationships and cross-site references, timestamps, status enums, validation rules, and a version for the evidence contract. Persist investigation history and the communication log wherever the chosen approach legitimately allows, and document what is lost on reload.

---

13. SECURITY AND TRUST

Implement and test:
- All peer responses and all data fields (commit messages, task descriptions, test names, logs) are untrusted input. Defend against prompt injection, and prove it with the seeded adversarial cases.
- Validate every cross-site response against the shared schema before use. Reject or quarantine invalid responses and show that in the UI.
- Agents may use only the tools their own site exposes. No arbitrary code execution, no unrestricted data access.
- Recommendations are never executable by themselves. Consequential actions require an explicit human click, and a test must prove the rollback cannot run without it.
- Respect the spec's rules on what private context may return to a caller.
- No secrets in the repo or in client code. Provide .env.example where needed. Never log keys.
- Input validation, safe HTML rendering (no injecting untrusted strings as markup), strict CORS configured as the spec requires and no broader, and a clear statement of what each site exposes publicly.
- Audit logging for approvals, rejections, escalations and cross-site calls.
- Do not use dependencies with licenses or terms that conflict with the rules.

---

14. KIRO DEVELOPMENT WORKFLOW

Use Kiro as the primary engineering environment. Do not start writing application code first.

After Phase 0 is approved:

Steering documents (in .kiro/steering/), each with real project-specific content: product vision; architecture standards; coding conventions; agent development guidelines; security requirements; UI design standards; testing standards; hackathon compliance rules.

Kiro specs (the source of truth for implementation):
- Requirements: functional and non-functional requirements, user stories, acceptance criteria, agent behavior specifications, end-to-end workflow requirements.
- Design: system architecture, site and component architecture, data model, evidence contract and message formats, sequence diagrams (including every failure path), security architecture, hosting architecture.
- Tasks: small, ordered, independently verifiable tasks with dependencies, including testing tasks.

Hooks where they add value: linting, type checking if TypeScript is used, running site build and validation scripts, running relevant tests, detecting TODOs, stubs and placeholder content, checking consistency after major changes.

Use specialized agent roles where useful: Backend/Platform Architect, Frontend Engineer, Multi-Agent Systems Engineer, QA Engineer, Security Reviewer. Use MCP integrations only when they provide genuine development value.

Do not create empty documents to claim that Kiro features were used.

---

15. ENGINEERING QUALITY REQUIREMENTS

Mandatory:
- Strict typing wherever TypeScript is used.
- Reusable components, separation of concerns, no enormous monolithic files, no unnecessary duplication.
- Centralized error handling, meaningful logging, consistent response formats, no silently swallowed errors.
- Schema validation on every boundary.
- Tests: unit tests for analysis logic, scoring and schema validation; integration tests for the cross-site call path; an end-to-end test of the signature scenario including a peer-failure case; a security test for prompt injection; a test proving rollback requires approval.
- Run every validation and check script the official repo provides and report results honestly. The README says an official validation script is still coming, so check the official repo for it before every milestone.
- Setup documentation, a README per site, an architecture document, and a description of the evidence contract.
- Accessibility checks: contrast, keyboard navigation, labels.

Prohibited:
- Placeholder buttons, dead links, fake charts, hardcoded statistics presented as live data, fabricated agent communication, unexplained scores, exposed secrets, silent failures.

---

16. IMPLEMENTATION PHASES

Stop and wait for my approval at every gate. Every gate report includes the compliance matrix rows relevant to that phase, with evidence.

Phase 0: Research and compliance (read-only). Do this phase now.
Phase 1: Foundation. Steering documents, specs, evidence contract schema, architecture and sequence diagrams, shared conventions.
Phase 2: One analyst site end to end (Testing). Prove the official build, serve and validate flow on a real conforming site, including its manifest, network, runtime and a working interface.
Phase 3: DevOps site. UI, agent network, website actions, approval flow, delivery health engine, using clearly labeled temporary peer stubs only.
Phase 4: Repo and Tasks sites.
Phase 5: Real cross-site integration. Replace stubs with real calls through the official mechanism. Run check_partner and follow the patterns of the linked official examples. Implement and test every failure path.
Phase 6: Demo mode, scenarios, analytics, polish, accessibility, security tests including prompt injection.
Phase 7: Public deployment. HTTPS hosting for all four sites, CORS verified from a different origin, manifests and network files reachable, URLs correct, validation run against the deployed URLs, clean-browser test with no login and no keys, uptime plan through January 18, 2027, final line-by-line compliance report, and the complete submission checklist (description, screenshots, video script under 2 minutes, license).

---

17. PHASE 0 INSTRUCTIONS (DO THIS NOW)

Do NOT write application code, specs, steering files or any site files. Create only these four files in D:\deliveryos-mesh\docs\ and then STOP.

1. docs/compliance-matrix.md, as defined in section 3.

2. docs/submission-checklist.md: all non-code deliverables (Devpost text, video script outline for under 2 minutes, screenshots, license, hosting ownership and uptime plan, judge testing instructions, English-language check) with the January 4, 2027 internal deadline.

3. docs/judging-map.md: for Stage One and each Stage Two criterion, quote the rule's wording, list the concrete features that earn points, and flag where we are weak.

4. docs/research-report.md: quote exact spec and skill text (with file, section, and commit or checkout noted) for every normative claim. Answer:
 a. Which files must a conforming site publish, at which URLs? Show the manifest schema with a real example from the repo.
 b. How is a network defined and built (HOCON to resolved JSON; build_network.mjs inputs, outputs, flags)?
 c. How does the browser runtime load and run it? What must the site include?
 d. How are website actions and tools exposed (website_* tools, WebMCP/MCP)?
 e. Cross-site calls: discovery, peer-link and peer-policy metadata, permissions, CORS, the bridge page, check_partner.mjs. Walk through harbor_tours_agentified and guesthouse_agentified, and explain what "peer agents run in the caller's browser" means for where data and actions live.
 f. Inference: default router and model versus visitor BYOK; what the Otari credits can be used for; how to avoid exposing keys and uncontrolled cost.
 g. What the scripts validate today, and what is missing.
 h. Where persistent state can legitimately live under this architecture, and what survives a reload.
 i. Hosting needs for public HTTPS and CORS, and options that stay up through January 18, 2027 without a login.
 j. The official repo's license and what it requires of derivative work.
 k. Conflicts or gray areas between my design and the rules or spec, each written as "Needs clarification from organizers" with the exact question.
 End with "Open questions and risks" and a proposed folder layout for sites/deliveryos-devops.

When all four files are written, stop. Do not start Phase 1. Wait for my review.

---

18. DEFINITION OF DONE (for the whole project)

- All four sites are publicly reachable and independently valid under the spec; DevOps passes Stage One alone.
- The signature scenario runs live across real separate origins with real requests and responses.
- Peer unreachable, timeout, schema violation, policy denial and prompt injection are each handled and demonstrated.
- Rollback cannot execute without explicit human approval, proven by a test.
- All official validation and check scripts pass, with output saved to docs/validation/.
- Every row in the compliance matrix is verified with evidence.
- No secrets in the repository or its history.
- The README and architecture docs let a stranger reproduce the build.
- The video, screenshots and description are ready by January 4, 2027.


