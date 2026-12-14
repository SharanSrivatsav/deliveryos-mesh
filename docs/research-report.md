# DeliveryOS Mesh — Phase 0 Research Report

Read-only study of the official material. No application code, specs, or site files were written. Nothing in `reference/` or `D:\agentic-web-official` was modified (verified: both `git status` clean except a pre-existing untracked `spec_diff.txt` in the official repo that predates this work and was not created here).

**Normative source (spec):** `reference/agentic-web/docs/worldwide_agentic_web_mvp_spec.md` at commit **`fd872b9`** (2026-11-10), titled "MVP Profile 0.2 | 6 November 2026". Read via `git show fd872b9:…`. Quotations below are from that commit unless a file path is given, in which case the file was read from the latest checkout (`be495ff`, 2026-12-13).

**Node.js present:** `node --version` → **v24.18.0** (≥ 22 required). Verified on this machine.

---

## Spec version: 0.2 vs 0.3

The master prompt asked to confirm that the later commit `a0ceda3` (Profile 0.3, 2026-11-18) is editorial only. **Confirmed by `git diff fd872b9 a0ceda3 -- docs/worldwide_agentic_web_mvp_spec.md`.** The only changes are:
- version line "0.2 | 6 November 2026" → "0.3 | 18 November 2026";
- two normative-reference links repointed from a private SharePoint URL to a public GitHub HOCON reference and to `docs/providers/providers.md`;
- typo fixes: "MAYautomate" → "MAY automate"; a duplicated "Result return: Result return:" → "Result return:".

**No normative requirement (MUST/SHOULD/MAY) changed in wording or substance.** Building to 0.2 is identical in behavior to 0.3. The repo README FAQ agrees: "MVP Profile 0.2 or 0.3. They are the same apart from fixed links and typos." Recommendation: build to 0.2, stay compatible with 0.3 (no action needed for compatibility).

## Repo changes after the spec commit that affect the build

`git log fd872b9..HEAD` = **449 commits**. The `skills/` tree did **not exist** at `fd872b9` (`git cat-file -e fd872b9:…/check_partner.mjs` → "exists on disk, but not in fd872b9"; skills file count at fd872b9 = 0). **The entire agentify-website skill, runtime, scripts, templates, and examples were added after the spec commit.** So we must read the spec at `fd872b9` but the skill/runtime/examples from the latest checkout — exactly as the master prompt instructed.

Non-merge commits touching `skills/ tests/ examples/` that matter to the build (most recent first, abbreviated):
- Private-context (`sly_data`) handling matured: read allow rules the neuro-san way; apply `to_upstream`/`from_downstream`; let site actions keep private values from the model (0d81292, 2921976, ade9a9a, 552dea4). **Relevant to the evidence contract's private-context design.**
- `7c2644a` keep website actions for network files built before "toolbox agents"; `892bcb8` give each agent its own website actions. **Relevant: each agent only gets the website_* tools listed in its own `tools`.**
- `f3ee9d0` HOCON parser stops at a `}` inside an array instead of hanging. **Relevant to authoring network files.**
- Publisher-funded default router added and hardened (eb1555a→0a8dbcc, 9fb36d3, ca7da75). **Relevant to the no-key judge requirement.**
- Connect with Otari / OpenRouter OAuth sign-in (0d921cd, 44e756b, …). **Relevant to BYOK UX.**
- Linking machinery, bridge templates, partner reads/writes, consent-card timing (f682f7e, 1fc5267, b96c308, 41e24ab, a54a1bb, 635ddf5). **Core to cross-site calls.**
- Trusted Types support (eb7a098, 2e539e9). **Relevant to CSP/security.**
- Default model switched to `alibaba/qwen3.8-flash`, examples defaulted to hosted Otari (d955a64, 04f600a). **Relevant to default inference.**

Net: the build toolchain, runtime, and the three linked examples are all post-spec and are the practical source of truth for *how* to build a conforming site. I verified the toolchain runs (see §g).

---

## a. Files a conforming site must publish, and at which URLs

Spec §3.3 ("Minimum Public Files") table, quoted:

> "| agent-manifest.json | One or more networks with name, front_man, and hocon; top-site LLM router metadata; peer policy; optional brand, MCP, linking, deployment, action, theme, and coded-tool metadata | Public GET from the derived site base; CORS enabled for callers |
> | Network definition | Resolved document conforming to the Neuro SAN agent-network schema, serialized as JSON for browser loading | HTTP(S) location declared by the manifest; public GET access … |
> | links.json (peer-network link map) | Publisher-owned default peer-network bindings … | Public GET … |
> | Optional coded-tool bundle | … | Public GET; … isolated … Web Worker … |"

Network URL convention (spec §3.2, point 1):
> "A peer network is identified by an HTTP or HTTPS URL whose final path component is its published network name. … the runtime treats the preceding path as the site base and retrieves `agent-manifest.json` from that base. For example, `https://peer.example/agents/transit` identifies the transit network listed in `https://peer.example/agents/agent-manifest.json`."

In practice (skill + examples), a published site has:
`agent-manifest.json`, `<network>.network.json`, `links.json`, `agent-mcp.json`, `.well-known/nsdeploy.json`, `.well-known/nsdeploy-agent.json`, `bridge/action-bridge.html`, `bridge/agent-manifest.json`, optional `bridge/bridge-actions.js`, `runtime/`, and the page (`index.html`, `site.js`, `site-actions.js`, styles). The discovery files and `agent-mcp.json` are **optional** per spec §3.3 ("not required for this version's conformance") and the runtime does not read them (`bundle_and_hosting.md`, "How others find the site").

### Manifest schema — real example (harbor tours, latest checkout)
Key fields the runtime reads (`bundle_and_hosting.md`, "The manifest"): `networks[].name`, `.front_man`, `.hocon`, `.description`, `.sample_queries`; `brand`; `theme.primary`; `llm_router.{base_url, byok_router, mock, publisher_funded}`; `peer_policy` + `allowed_peers`; `deployment.mode` = `"static"`; `actions.{version, module, bridge, agentTools}`; `linking.exports[].aliases`. Verbatim example:

```json
{
  "brand": "Marrow Point Harbor Tours Assistant",
  "networks": [
    {
      "name": "marrow_point_harbor_tours",
      "front_man": "harbor_tours_assistant",
      "hocon": "./marrow_point_harbor_tours.network.json",
      "description": "Ask about our boat trips and sea wall walk, find times and prices, fill your basket, and reserve or cancel trips.",
      "sample_queries": ["Which trips welcome dogs, and which have step-free boarding?", "..."]
    }
  ],
  "llm_router": { "base_url": "https://api.otari.ai/api/v1", "mock": false, "byok_router": "https://api.otari.ai/api/v1" },
  "allowed_peers": ["http://127.0.0.1:8080", "http://[::1]:8083"],
  "peer_policy": { "mode": "closed", "deny_origins": [], "note": "Calls only the partner sites in allowed_peers, after the visitor agrees, plus page-local actions." },
  "theme": { "primary": "#1f3c68" },
  "deployment": { "mode": "static", "self_contained_runtime": true, "browser_mock": false, "direct_byok": true, "direct_mcp_requires_cors": true, "public_mcp_facade": false },
  "actions": { "version": 1, "module": "./site-actions.js", "bridge": "./bridge/action-bridge.html", "agentTools": ["get_tours_state", "get_good_to_know", "find_departures", "..."] }
}
```

The `networks[0].hocon` points to the resolved JSON, not the `.hocon` source (that filename is a convention; the manifest location is authoritative — spec §3.3: "The reference implementation commonly publishes a resolved network definition as `<network>.network.json`. This filename is a convention, not an interoperability requirement").

## b. How a network is defined and built

- **Authoring:** a `.hocon` file (Neuro SAN HOCON data model, spec §2). Only the runtime's HOCON subset is allowed — "No include directives and no substitutions" (template header comment). Shared text goes in `commondefs.replacement_strings` via `{placeholder}`.
- **Network content (spec §2.1):** identity/metadata (stable `name`, description, front agent); internal agent definitions (unique `name`, `function.description`, `function.parameters` as JSON Schema, `instructions`, `tools`); invocation schemas; model settings (hints only); private-context rules (deny-by-default, explicitly named fields); external capabilities (peer-network URLs, MCP descriptors).
- **Build:** `node skills/agentify-website/scripts/build_network.mjs <out>/<network>.hocon --manifest <out>/agent-manifest.json`. Flags (from the script header, verified by reading `build_network.mjs`): `--manifest <file>`, `--runtime <dir>`, `--out <file>`, `--check`, `--max-instructions <n>`. Usage line: `node build_network.mjs <network>.hocon [--manifest FILE] [--runtime DIR] [--out FILE] [--check]`.
- **Outputs:** writes `<network>.network.json` (parsed with the runtime's own parser, so the published file is exactly what the browser loads), plus `agent-mcp.json`, `.well-known/nsdeploy.json`, `.well-known/nsdeploy-agent.json`, and when the manifest has `actions`, `bridge/action-bridge.html` + `bridge/agent-manifest.json`. With `--check` it writes nothing and reports problems; exits 1 on error.
- **What `--check` validates** (SKILL.md step 5 + README Testing table): network parses + passes the runtime validator; no leftover `<...>`/`TODO`; no `demo_mode`/AAOSA; every agent reachable; every agent has a model; instructions not oversized; website_* tools match the manifest; action bridge present and correct; partner URLs the runtime would accept; partners have `link_labels`; discovery/generated files up to date.

## c. How the browser runtime loads and runs it

Spec §3 / §3.1: a conforming runtime MUST run in a normal web page and execute the graph in JavaScript — parse and validate (reject malformed/duplicate/missing/invalid front agent before any model call); run the agent loop (streaming, tool calls, agent-to-agent delegation, bounded history); use MCP as the baseline tool interface (user approval before third-party MCP); handle local site actions (validate args, show destination+args before a write/irreversible op); report outcomes accurately (distinguish HTTP/tool response from verified business outcome; timeouts after a write begins = unknown outcome; never independently repeat an unknown-outcome write); bound execution (finite limits on depth, invocations, remote calls, concurrency, elapsed time).

The site must include the `runtime/` folder and boot it. `site.js` calls `boot("#agent-app", {originUrl, sandboxWorkerUrl})` where `originUrl` is the folder holding `agent-manifest.json` (`bundle_and_hosting.md`, "Mounting"). The mount element needs `data-ns-slot` children `header`, `chat`, `agents`, `settings`. The runtime is the edited nsdeploy copy at nsdeploy commit `53a787c`; **protocol name is `nsdeploy`** (runtime/README.md), used for `<protocol_name>` in the manifest and the `.well-known` filenames.

## d. How website actions and tools are exposed

- The page's operations are registered as **site actions** in the module named by `agent-manifest.json` → `actions.module` (default `./site-actions.js`), which exports `registerActions(actions)` and calls `actions.register(def)` once per action (`site_actions.md`). Each definition has `name`, `description`, `inputSchema` (restricted JSON-Schema keyword set), `effect` (`read` | `write` | `irreversible`), optional `availability` (omit for local-only), `timeoutMs` (default 180000), optional `slyData {reads, writes}`, and `execute(args, context)`.
- Only actions listed in `actions.agentTools` become `website_<name>` model tools, and only for the agents whose `tools` array names them (runtime/README.md; `892bcb8`). The build inserts a "toolbox agent" per name.
- **Effect semantics in this edited runtime (important gap):** `read` and `write` run immediately with **no dialog**; only `irreversible` opens the confirmation dialog. Spec §3.1 asks the runtime to show the visitor a write before it runs, so the skill explicitly flags this gap (`site_actions.md`, "Choose the effect carefully": "The spec asks the runtime to show the visitor a write before it runs (section 3.1), so tell the user about this gap"). **Design consequence for DeliveryOS:** any consequential action (e.g., the simulated rollback) MUST be `effect: "irreversible"` so the human-approval dialog fires — this is how we satisfy the "no consequential action without explicit human click" requirement.
- **MCP / WebMCP:** MCP is the spec's baseline tool interface (§3.1). A static site has no MCP server (`agent_mcp.available: false`). WebMCP is listed as future work (spec §7; README FAQ "WebMCP integration is listed as future work … sites built with the skill do not support it yet"). **We will not claim WebMCP.**

## e. Cross-site calls

Mechanism (spec §3.2; `linking.md`; runtime/README.md):
1. **Reference** a peer by its network URL (site base + network name). Caller fetches the peer's `agent-manifest.json`, selects the exact-name network (fails closed if no exact match — spec §3.2 point 5), fetches + validates the `.network.json`.
2. **Declare** the peer: put the exact URL in the calling agent's `tools`; put the peer origin in `allowed_peers` with `peer_policy.mode: "closed"`; add a `link_labels` entry (the consent-card name).
3. **Consent:** an interactive runtime MUST identify the external origin + purpose and get user approval before each contact (spec §3.2 point 4, §5 "Explicit destinations"). The consent card shows label, host, and first 140 chars of the request.
4. **Local execution:** "The peer's agents run in the caller's browser" (spec §3.2 heading). The peer uses the **caller's** router, model policy, and step limit; a user key goes only to the caller's router, never to the peer (spec §3.2 point 2; §4 "Router-only disclosure").
5. **Validation before `allowed_peers` check** is done by `check_partner.mjs` offline. Usage: `node check_partner.mjs <partner network URL> [--origin <this site's origin>]`.
6. **Result return (spec §3.2 point 7):** "The peer front agent's answer and declared structured output return through the caller's normal tool-result path. Private context MUST NOT return through that path except for fields explicitly permitted by the caller network."

**What "peer agents run in the caller's browser" means for DeliveryOS (design-critical):**
- When DevOps calls Testing/Repo/Tasks, the peer's *agent network definition* is fetched and instantiated **inside the DevOps visitor's browser tab**, running on the DevOps visitor's router/key/step-limit. The peer's **instructions and network JSON are public data**; they are untrusted input to the caller's model (spec §5 "Untrusted instructions").
- The peer's **data and site actions stay on the peer's origin.** A peer only exposes functions through its own `bridge/bridge-actions.js` (reads in a hidden frame on the peer origin; writes in a window on the peer origin), and only to caller origins it lists in `callerOrigins`, and only actions in its own `actions.agentTools` that its agents list (`linking.md`, "Site tools"; runtime/README.md). So **each analyst site owns its evidence**: DevOps cannot read Testing's data directly; it receives only what Testing's shared reads return and what Testing's agent says.
- Therefore the "evidence" a peer returns is: (a) the peer front agent's text answer, (b) declared structured output, and (c) explicitly-allowed `sly_data` fields. Everything else is denied by default.

**Walk-through of the two linked examples (verified by reading + running):**
- `harbor_tours_agentified` front agent `harbor_tours_assistant` lists partner URLs `http://127.0.0.1:8080/tidewhistle_guesthouse` and `http://[::1]:8083/little_oven_pizza` in its `tools`; `allowed_peers` lists those origins; `link_labels` maps each URL to a display name. Its `bridge/bridge-actions.js` shares three **reads** (`get_tours_state`, `get_good_to_know`, `find_departures`) with `CALLERS = [127.0.0.1:8080, [::1]:8083]`, plus a booking window write. Reads run in a hidden frame on the tours origin.
- `guesthouse_agentified` is symmetric; it lists the tours + pizza URLs and shares its own reads.
- **Private context example:** the tours front agent declares `allow.to_upstream.sly_data: ["tour_code"]` so a booking code returns to the caller as `sly_data`, never through model-visible text (matches spec §3.2 point 7 and runtime/README "Private context").

## f. Inference: default router vs BYOK; Otari credits; key safety and cost

Spec §4: "A site MAY publish a default router and model that work without a visitor-supplied key." Two modes: default inference (publisher funds/authenticates) and optional BYOK (visitor supplies router+model+credential). Key handling (§4 "Credential handling"): a BYOK key "remains in the caller's browser and is attached only to model requests sent to the selected router" and MUST NOT appear in URLs, manifests, network specs, prompts, action arguments, traces, analytics, or peer-site requests. "Router-only disclosure": a loaded peer inherits the caller's router and cannot receive the user key.

**No-key-for-judges route (rules T1):** set `llm_router.publisher_funded: true` with `base_url` pointing at a **small proxy the entrant controls** (e.g., Cloudflare Worker) that injects the entrant's provider key server-side; `byok_router` must be a **different** URL (the build refuses equal URLs). The runtime then calls `base_url` with no `Authorization` header (`bundle_and_hosting.md`, "Paying for visitors' model calls"; runtime/README "Publisher-funded router"). **Cost controls the proxy must enforce** (from the same doc): hard spending cap (also on the provider key), per-visitor limit (e.g., per IP), model allow-list, a `max_tokens` the proxy sets (runtime sends none), request-size limit, and a 429 + plain-text message when exhausted. The static site stays static; the proxy is a separate service. **This proxy is the one piece of server-side infrastructure we need; it does not run agents (agents still run in the browser), so it does not violate the "no server-side agent runtime" tenet** — but confirm with organizers (compliance Q5).

**Otari credits:** README "Mozilla's Otari" — "Hackathon registrants get free Otari credits (limited to the first 100 registrants). Sign up at otari.ai, then redeem the voucher code … on your billing page." Rules §4 "Entrants will receive information on accessing Otari credits upon registration." §8 lists Otari credits as part of each prize. Otari is an OpenAI-compatible LLM gateway usable as the router (`docs/providers/otari.md`); hosted Otari allows browser CORS; default example model `alibaba/qwen3.8-flash`. **Use:** Otari credits can fund LLM inference (as router), either via BYOK or behind our publisher-funded proxy. **Caveat:** credits are limited to the first 100 registrants, so availability is unconfirmed (compliance C1). Some Otari models fail without `max_tokens`; `alibaba/qwen3.8-flash` is safe.

## g. What the scripts validate today, and what is missing

Three scripts in `skills/agentify-website/scripts/` (README Testing table): `build_network.mjs --check` (your own files), `serve_site.mjs` (local host with correct CORS/framing headers; no validation itself), `check_partner.mjs` (a live site as another origin sees it).

**Verified on this machine (read-only; output saved to my temp during Phase 0):**
- `build_network.mjs --check` on `harbor_tours_agentified` and `guesthouse_agentified` → both **exit 0**, "these files are up to date", no errors.
- Served both examples with `serve_site.mjs` (ports 8081/8080, different host names), then:
  - `check_partner.mjs http://127.0.0.1:8080/tidewhistle_guesthouse --origin http://localhost:8081` → **exit 0**, "can be called from http://localhost:8081".
  - `check_partner.mjs http://localhost:8081/marrow_point_harbor_tours` (no origin) → **exit 0**.
  - Negative: `check_partner.mjs http://localhost:8081/no_such_network` → **exit 1**, "The manifest lists no network named 'no_such_network', and a caller never runs another one" — confirms fail-closed on unknown network name (spec §3.2 point 5).

**Missing:** the repo's official **validation script is not yet published.** README Testing: "A validation script will be in this repo before the challenge deadline. Run it to check that your submission is compliant." Action: check the official repo before each milestone (research-report + compliance J1) and run it against the deployed URLs when it lands. Also note the skill scripts enforce the *skill's own conventions*, so a site built another way "may get messages the spec does not require" (README) — our conformance target is the spec §6 checklist, not only the skill scripts.

## h. Where persistent state can legitimately live, and what survives a reload

Spec §1.1: "Tab-scoped execution: The browser runtime operates for the lifetime of the page. Scheduled, event-driven, background, or durable tasks require a hosted runtime or another service." The architecture is static hosting + browser execution; there is no application server by default (README FAQ "Do I need a server? No …").

Options for DeliveryOS persistent state (incidents, investigations, findings, approvals, audit log, settings, health snapshots):
- **In-memory (page lifetime):** simplest; **lost on reload.** The examples keep bookings/reservations in memory and say so.
- **`localStorage` / `IndexedDB` (origin-scoped, survives reload, per-browser):** suitable for the audit log, incident/investigation history, settings, and seeded demo data. Not shared between visitors; cleared by the user. BYOK keys are already stored in origin-scoped `localStorage` by the runtime (spec §4 "Reference storage").
- **A hosted service the entrant controls** (same pattern as the inference proxy): the only way to get cross-visitor durable state. Adds ops burden and a server; optional, not required for conformance.

**Recommended for the submission:** seed deterministic synthetic data in the bundle (so the demo works instantly on load), and persist incidents/approvals/audit to `localStorage`/`IndexedDB` for continuity within a browser. Document explicitly that cross-visitor/durable state is out of scope and that a reload restores the seeded baseline (matches the examples' honesty about in-memory data). A "Reset Demo Data" control clears the stored copy back to the seed.

## i. Hosting needs for public HTTPS + CORS, and options that stay up through Jan 18 2027

Spec §3.3/§3.4 + `bundle_and_hosting.md` "Static hosting": serve these with `Access-Control-Allow-Origin: *` — `agent-manifest.json`, `<network>.network.json`, `links.json`, `agent-mcp.json`, `.well-known/nsdeploy.json`, `.well-known/nsdeploy-agent.json`. Serve `runtime/sandbox-worker.js` with `Content-Security-Policy: default-src 'none'; script-src blob:; connect-src 'none'; worker-src 'none'`. Do **not** send `X-Frame-Options`/`frame-ancestors` for `bridge/` (callers load `bridge/action-bridge.html` in a hidden frame). Production MUST use HTTPS (spec §3.2/§3.3). If a page CSP is sent, allow the LLM router in `connect-src` and each partner origin in `connect-src` + `frame-src`.

Host options that are static, HTTPS by default, free tier, no login wall, and stay up (candidates — pick in Phase 1/7): Netlify (has a documented `_headers` format in the skill), Cloudflare Pages, GitHub Pages (note: `.well-known` only works at domain root; per-path CORS config is limited — verify), Vercel static. Requirement: the free tier must not sleep or expire inside the judging window, and custom headers (CORS, CSP) must be configurable. The publisher-funded inference proxy can be a Cloudflare Worker. **Four sites need four origins** (or four subdomains) so cross-origin calls are genuinely cross-origin.

## j. The official repo's license and what it requires of derivative work

`reference/agentic-web/LICENSE` is **Apache License 2.0** (201-line standard text). The runtime copies carry `runtime/LICENSE.txt` (also Apache-2.0). The repo LICENSE has the boilerplate "Copyright [yyyy] [name of copyright owner]" placeholder (no filled copyright line); the runtime is described in `runtime/README.md` as a copy of nsdeploy (Apache-2.0).

Apache-2.0 §4 obligations for our redistribution (we ship a copy of `runtime/` in each site):
- (a) give recipients a copy of the License → keep `runtime/LICENSE.txt` in each site.
- (b) "cause any modified files to carry prominent notices stating that You changed the files" → we do **not** modify `runtime/` (the skill forbids it), so this does not apply to the runtime; the runtime README already documents nsdeploy's edits.
- (c) retain all copyright, patent, trademark, attribution notices from the source.
- (d) if a NOTICE file exists, include it. **No NOTICE file exists** in the repo (`git ls-files` shows only LICENSE/LICENSE.txt, no NOTICE), so (d) imposes nothing, but we should add our own attribution noting the Apache-2.0 runtime from cognizant-ai-lab/nsdeploy.

Rules §4 Intellectual Property requires open-source use to "comply with applicable open source licenses and … create software that enhances and builds upon the … open source product." DeliveryOS builds substantial original work (four agent networks, the evidence contract, the investigation engine, the UIs) on top of the Apache-2.0 runtime/skill — this satisfies "build upon." **Action (Phase 1):** add a short LICENSE/NOTICE section to each site and the repo crediting the Apache-2.0 runtime, and keep `runtime/` unmodified.

## k. Conflicts and gray areas — "Needs clarification from organizers"

> **Note added 2026-12-15.** The question wording quoted in this section is the Phase 0 **draft**. It is not what was posted. The questions were posted on 2026-12-15 in one forum topic, and the verbatim text is in `docs/organizer-qa.md`. The posted text is narrower in places: it does not ask about disclosing AI use, and it does not mention the inference proxy.

1. **Q1 — One URL, four sites.** *Question:* "Our submission is one public URL (DeliveryOS DevOps) that conforms to the spec on its own and optionally calls three peer agentic websites we also publish. Is a multi-site mesh under a single submission URL acceptable for Stage One, and are the peer sites judged for conformance individually or only the submitted URL?" (Also Q4.)
2. **Q3 — Employee eligibility / resources.** *Question:* "As a Cognizant (Sponsor) employee building entirely on personal time using only resources available to all entrants (public repo, own hardware, own or BYOK keys, public free-tier hosting), do we correctly fall under the Employee Prize, and does this satisfy the §4 Financial/Preferential Support restriction?"
3. **Q5 — Publisher-funded inference proxy.** *Question:* "To let judges use the site with no key, we plan a small entrant-controlled proxy that injects our provider key server-side while all agents still execute in the browser. Does this conflict with the 'no server-side agent runtime' model or any judging rule?"
4. **Gap (not a question, a design constraint):** the skill's edited runtime runs `write` actions without a pre-confirmation dialog; only `irreversible` prompts. Spec §3.1 wants writes shown first. We will mark every consequential action `irreversible`; we will **not** claim full §3.1 write-confirmation conformance for plain `write` actions, and we will disclose this in the description.
5. **Gap:** WebMCP is future work and unsupported by the skill runtime; we will not claim it despite the rules/README mentioning WebMCP as an agentic-web technology.

---

## Open questions and risks

- **Validation script not yet released** (§g). Risk: unknown conformance criteria. Mitigation: re-check the official repo before every milestone; design to spec §6 checklist now.
- **Four polished sites is a large scope for one entrant** (judging Design risk). Mitigation: concentrate polish on the submitted DevOps URL; keep analyst sites smaller but coherent.
- **Runtime is an edited third-party copy** (originality/Technological credit). Mitigation: original value lives in the agent networks, evidence contract, investigation + health engines, and UI; preserve Apache-2.0 notices.
- **Default inference cost** if judges hit the proxy (§f). Mitigation: hard caps, per-IP limits, model allow-list, 429 fallback; BYOK as the escape hatch.
- **Durable/cross-visitor state is not possible on static hosting** (§h). Mitigation: deterministic seed + `localStorage`/`IndexedDB`; document reload behavior; Reset Demo Data control.
- **Write-confirmation spec gap** (§k.5). Mitigation: `irreversible` for all consequential actions; disclose.
- **Otari credits limited to first 100 registrants** (§f, compliance C1). Mitigation: BYOK + any OpenAI-compatible provider works; do not hard-depend on Otari credits.
- **Eligibility unknowns** (Q3): resolve before investing in the full build.

## Proposed folder layout for `sites/deliveryos-devops`

Proposed only; not created in Phase 0. Mirrors the agentified-example layout so the official build/serve/check scripts work unchanged.

```
sites/deliveryos-devops/
  index.html                      # page + mounted assistant + investigation UI
  styles.css                      # site styles + assistant.css additions
  favicon.svg
  js/                             # page modules (export the page object, e.g. App.page)
    app.js                        # boot the page, hold App.page
    command-center.js             # dashboard screen
    deployments.js incidents.js investigation.js
    mesh-network.js delivery-health.js audit-log.js settings.js
    pipeline-data.js              # seeded synthetic pipelines/deployments (DevOps-owned)
    health-engine.js              # transparent scoring (documented formula, configurable weights)
    evidence-contract.js          # shared schema + validation (copied from /shared)
    store.js                      # localStorage/IndexedDB persistence + Reset Demo Data
  site.js                         # boots runtime; confirmation DIALOGS for irreversible actions
  site-actions.js                 # website_* actions (incident ops; rollback = irreversible)
  deliveryos_devops.hocon         # agent network source (incident commander + sub-agents)
  deliveryos_devops.network.json  # built; do not edit
  agent-manifest.json links.json  # public files (CORS); peer URLs + allowed_peers for the 3 peers
  agent-mcp.json .well-known/      # generated discovery files
  bridge/                          # action-bridge.html + agent-manifest.json (generated); bridge-actions.js if DevOps shares reads
  runtime/                        # copied unchanged from the skill (Apache-2.0; keep LICENSE.txt)
  tests/                          # node --test: network, actions, scoring, approval-gating, injection
  README.md                       # run/build/host instructions + Apache-2.0 attribution
_headers or .htaccess at site root for CORS + sandbox-worker CSP (host-specific)
```

Shared code (evidence-contract schema + validation, design tokens, evidence-card styles) lives once under a top-level `shared/` and is copied into each site at build time (documented copy strategy), since each site must be independently publishable and `runtime/` cannot import across origins.
