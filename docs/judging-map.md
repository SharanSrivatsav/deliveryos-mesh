# DeliveryOS Mesh — Judging Map

Maps the rules' judging criteria (`docs/hackathon-rules.md` §6) to concrete, demonstrable features, and flags where the project is currently weak. Quoted wording is from §6.

## Stage One — pass/fail conformance

> "The first stage will determine via pass/fail whether the Project is a conforming open agentic website as described in Submission Requirements." (§6)

The Submission Requirements (§4) require a public URL whose site contains: a conforming `.json` network description, a browser `runtime`, a user/agent interface, optional LLM/key config, and an agent network that interacts with the site and optionally other sites.

Features that earn the pass (on the **submitted DevOps URL**):
- `agent-manifest.json` + resolved `<network>.network.json`, served public + CORS (spec §3.3).
- `runtime/` copied unchanged from the skill, running the network in-browser (spec §3).
- Assistant interface mounted in the page (user interaction) + the investigation UI (agent interaction).
- ⚙ AI model settings for BYOK (optional interface, present anyway).
- website_* actions (interacts with the site) + live calls to Testing/Repo/Tasks + a bridge so peers can call DevOps (interacts with / is called by other agentic websites).
- All MVP interoperability checks in spec §6 pass (see `docs/research-report.md` §6).

**Where we are weak / at risk:**
- Conformance depends on the **edited nsdeploy runtime** copied from the skill, whose README states `write` actions run without a pre-confirmation dialog — a known gap vs. spec §3.1. For consequential actions we must mark them `irreversible` so the dialog fires. (research-report §e, §13.)
- Hosting must present manifests/network JSON with correct CORS on the real host (not just the local `serve_site.mjs`). Netlify `_headers` / Apache `.htaccess` must be set (research-report §i).
- Open question Q1/Q4: whether one submission URL covering a four-site mesh is judged as one conforming site or four. Mitigation: DevOps must pass entirely on its own, peers degrade gracefully.

## Stage Two — four equally weighted criteria

### 1. Technological Implementation
> "How well is the project built, and how effectively does it use the open agentic web specification?"

Features that earn points:
- Real cross-site agent calls through the official mechanism (peer-link, `allowed_peers`, consent, `check_partner.mjs`), not a simulated protocol.
- Versioned evidence-contract JSON schema validated at every boundary; invalid peer responses quarantined and shown.
- Capability-driven peer selection (reads peers' published manifests; does not hardcode).
- Correct use of `sly_data` private-context allow rules across sites (spec §5), confirmed by the runtime README behavior.
- Tests: unit (analysis, scoring, schema), integration (cross-site path), E2E (signature scenario incl. a peer-failure), security (prompt injection), approval-gating test.

Weak / risk: the runtime is an edited copy, not our own — originality of the *runtime* is low, so our technical credit must come from the agent networks, evidence contract, and investigation logic built on top (satisfies rules O2 "build upon"). Browser-tab-scoped execution limits what "autonomous" can mean (spec §1.1) — no background work.

### 2. Design
> "Does the project deliver a complete, coherent product experience not just a technical proof of concept?"

Features: shared design tokens across four sites; consistent status vocabulary and evidence-card component; the eight DevOps screens (Command Center, Deployments, Incidents, Live Investigation, Mesh Network, Delivery Health, Audit Log, Settings); real loading/empty/error states; accessible contrast + keyboard nav; no placeholder buttons/dead links/fake charts.

Weak / risk: four polished sites is a large surface for one entrant; risk of unfinished states. Mitigation: analyst sites (Testing/Repo/Tasks) ship a smaller, coherent screen set; polish concentrates on the DevOps submitted URL.

### 3. Potential Impact
> "Does the project make a credible, specific case for solving a real problem for a real audience and does the solution actually address it based on what's demonstrated? Does the project include any tools or services the Entrant built and shared with the community …?"

Features: a concrete, recognizable problem (multi-system incident triage for software delivery); a specific audience (release managers / on-call engineers); the demo shows measurable time-to-root-cause compression; the shared evidence-contract schema published for the community (counts explicitly, rules U12).

Weak / risk: all data is simulated, so impact is argued, not measured in production. Mitigation: make the synthetic scenario realistic and the reasoning transparent; state clearly what would change with real integrations; ship the schema as a reusable artifact.

### 4. Quality of the Idea
> "Is this a creative, non-obvious use of an open agentic website and does the team show genuine understanding of the problem space?"

Features: agentic-web used for machine-to-machine evidence exchange between independent sites (not a single chatbot); evidence-vs-inference discipline; human-in-the-loop for consequential actions; prompt-injection defenses demonstrated with adversarial seed data.

Weak / risk: "incident investigation" is a known AIOps space; novelty is the open-agentic-web, cross-origin, capability-discovery framing. Lean on that in the description.

## Cross-cutting: machine-readable judging
> "Judging may … utilize … automated AI-driven analysis." (§6)

Keep `agent-manifest.json`, network JSON, and the Devpost description clean and plain so automated analysis parses them. Every normative claim in the description must be literally true of the deployed site.

## Tie-breaking (§6)
Ties resolve by the first criterion in order: Technological Implementation, then Design, then Potential Impact, then Quality of the Idea. Implication: when trading effort, protect Technological Implementation first.
