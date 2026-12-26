# DeliveryOS Mesh — Hackathon Compliance Matrix

Source of truth: `docs/hackathon-rules.md` (Open Agentic Web Challenge Official Rules), read in full on 2026-12-14. Spec conformance is tracked separately in `docs/research-report.md` against `worldwide_agentic_web_mvp_spec.md` at commit `fd872b9` (MVP Profile 0.2).

Status legend: NOT STARTED · IN PROGRESS · VERIFIED (ran a check and saw it pass) · BLOCKED · NEEDS CLARIFICATION.

Rows start NOT STARTED. A row is VERIFIED only when evidence is saved under `docs/validation/`, and the evidence file is named in the row. Section K lists the evidence saved so far (Phase 0 tooling logs and the Phase 1 contract validation). Section J records the design decisions D-1 to D-13. Dates: the internal deadline is Monday, January 4, 2027. The submission deadline is Monday, January 11, 2027, 8:00 am PT.

> Note on dates: `docs/hackathon-rules.md` §1 reads "Submission Period: Wednesday, November 11, 2026 (8:00 pm Pacific Time) – Monday, January 11, 2027 (8:00 am Pacific Time)". The Submission Period **starts** Wednesday, November 11, 2026, 8:00 pm PT and **ends Monday, January 11, 2027, 8:00 am PT (9:30 pm IST)**. The Judging Period runs January 11, 2027, 10:00 am PT – January 18, 2027, 5:00 pm PT.

## A. Dates and timing (§1)

| ID | Rule text (abbrev.) + section | Deliverable that satisfies it | Verification | Phase gate | Status |
| --- | --- | --- | --- | --- | --- |
| D1 | "Submission Period: Wednesday, November 11, 2026 (8:00 pm Pacific Time) – Monday, January 11, 2027 (8:00 am Pacific Time)" (§1); "Once the Submission Period has ended, you may not make any changes or alterations to your Submission" (§5) | All submission materials entered on Devpost before Monday, January 11, 2027, 8:00 am PT (9:30 pm IST); internal deadline January 4, 2027 | Devpost submission timestamp screenshot | Phase 7 | NOT STARTED |
| D2 | "Judging Period: … – Monday, January 18, 2027 (5:00 pm Pacific Time)" (§1); Testing: "available free of charge and without any restriction … until the Judging Period ends" | All four sites publicly reachable, no login, through Jan 18 2027 5:00 pm PT | Uptime log + clean-browser reachability check dated within judging window | Phase 7 | NOT STARTED |
| D3 | "Winners Announced: on or around Tuesday, January 19, 2027" (§1) | None (informational) | n/a | n/a | VERIFIED (no action) |

## B. Eligibility (§3)

| ID | Rule text (abbrev.) + section | Deliverable | Verification | Phase gate | Status |
| --- | --- | --- | --- | --- | --- |
| E1 | "Employees of the Sponsor, the Partners … Employee Entrants are eligible to win the Employee Prize only." (§3) | Entrant self-identifies as Cognizant (Sponsor) employee; targets Employee Prize | Written confirmation from entrant of employment status | Phase 1 | NEEDS CLARIFICATION (Q3 UNANSWERED: Employee Prize only. Safe option in force.) Entrant's declaration, 2026-12-15, not verified: all accounts and equipment are personally owned and paid for, and nothing was provided or paid for by the employer (see `docs/organizer-qa.md`, "Independence declaration"). |
| E2 | "Employee Entrants may not submit a Project developed as part of their job duties or using Sponsor or Partner resources that are not available to all Entrants." (§4 Financial/Preferential Support) | Project built on entrant's own time, only with resources available to all entrants (public repo, own machine, own/BYOK keys, public hosting) | Declaration in README + provenance notes; no employer code/data/accounts | Every phase | IN PROGRESS (rule recorded in `.kiro/steering/hackathon-compliance.md`; must hold through build. Q3 UNANSWERED.) Entrant's declaration, 2026-12-15, not verified: the GitHub account, Kiro, the laptop, hosting and model-provider accounts are personally owned and paid for; nothing was provided or paid for by the employer; the only credits used are Otari credits provided to all entrants on registration. No independent check is possible. See `docs/organizer-qa.md`, "Independence declaration", note 1 on the credits wording. |
| E3 | "Individuals who are residents of … a country … where the laws of the United States or local law prohibits participating" excluded (§3) | Entrant confirms eligible jurisdiction | Entrant confirmation | Phase 1 | NEEDS CLARIFICATION (confirm entrant jurisdiction) |
| E4 | "must appoint … one individual (the 'Representative')" for a Team/Org (§3, Submission Requirements) | If solo, N/A; if team, named Representative | Submission form | Phase 7 | NOT STARTED |

## C. Project requirements — what to create (§4 Project Requirements)

| ID | Rule text (abbrev.) | Deliverable | Verification | Phase gate | Status |
| --- | --- | --- | --- | --- | --- |
| P1 | "working open agentic website built with standard open web technologies that conforms to the open agentic web specification published at … as of the start of the Submission Period" | DevOps site (submitted URL) conforms to MVP Profile 0.2 | `build_network.mjs --check` + `check_partner.mjs` pass; spec checklist in research-report §6 all pass | Phase 2, 5, 7 | IN PROGRESS. The Testing site (a peer, not the submitted URL) passes the official build check and `check_partner.mjs`, locally and deployed (TS-EV-1, TS-EV-3). The DevOps site does not exist yet. |
| P2 | "publicly accessible, run consistently in a current web browser, and function as depicted in the video / text description" | Deployed HTTPS site; video and description match live behavior | Clean-browser test; video/behavior parity review | Phase 7 | IN PROGRESS. Testing site only: it loads in headless Chrome over HTTPS with no CSP violations or console errors (TS-EV-5). No video or description exists. |
| P3 | "Projects must be either newly created … or … significantly updated after the start of the Hackathon Submission Period" | Entire repo created during Submission Period; git history shows it | `git log` first commit date ≥ 2026-11-11 | Phase 7 | IN PROGRESS (repo initialized 2026-12; within window) |
| P4 | "If a Project integrates any third-party SDK, APIs and/or data, Entrant must be authorized to use them" | Dependency + provider inventory with license/terms check; only compliant tools | License audit doc; `npm ls` / SBOM; provider ToS review | Phase 1, 5, 7 | NOT STARTED |

## D. Submission requirements — the URL and its contents (§4 Submission Requirements)

| ID | Rule text (abbrev.) | Deliverable | Verification | Phase gate | Status |
| --- | --- | --- | --- | --- | --- |
| U1 | "Provide the URL to your (public) open agentic web site." | One public HTTPS URL for DeliveryOS DevOps | URL resolves over HTTPS from a clean browser | Phase 7 | IN PROGRESS. https://deliveryos-devops.pages.dev answers 200 over HTTPS with no login (DV-EV-2, DV-EV-6). Final URL and a clean-browser check by the entrant remain for Phase 7. |
| U2 | "a publicly accessible conforming `.json` file that describes an agent network and its capabilities" | `agent-manifest.json` + resolved `<network>.network.json`, CORS-enabled | GET returns 200 with `Access-Control-Allow-Origin: *`; parses + validates | Phase 2, 7 | IN PROGRESS. Testing site only: the six public files return 200 with `*` and no other path does (TS-EV-3, HT-2, HT-3). DevOps does not exist yet. |
| U3 | "a `runtime` file that can run the agent network in the browser" | `runtime/` copied unchanged from the skill | Site boots and runs the network in-browser | Phase 2, 7 | IN PROGRESS. Testing site only: the unmodified runtime boots in Chrome and the assistant asks for a key (TS-EV-5). The partner network runs in a caller's browser with a scripted router (TS-EV-4). A live model has not answered (BYOK-1 pending). |
| U4 | "an interface that allows users or agents to interact with the agent network" | Assistant UI mounted in the DevOps page + the investigation UI | Manual + scripted interaction | Phase 3, 7 | IN PROGRESS. DevOps site: 7 screens and the assistant mount in a real browser, scripted router only (DV-EV-4 to DV-EV-6). Keyboard and screen-reader checks NOT TESTED. A live model has never answered. |
| U5 | "an optional interface that allows users to configure LLMs and keys" | ⚙ AI model settings panel (BYOK), provided by runtime | Panel visible; BYOK path works | Phase 3, 7 | IN PROGRESS. The panel is mounted on the Testing site (TS-EV-5). The BYOK path is NOT verified: OpenRouter Connect saved a key but the free models returned HTTP 429. Anthropic direct is untested. |
| U6 | "the agent network should be able to interact with the website, optionally with other agentic websites, and/or be called by other agentic websites" | website_* actions + cross-site calls to Testing/Repo/Tasks + bridge so peers can be called | Live cross-site investigation; `check_partner.mjs` both directions | Phase 5, 7 | IN PROGRESS. The Testing site can be called: a real browser on another origin showed the consent card, ran the partner network, and got a response that passes the shared validator, with a scripted router (TS-EV-4). No DevOps caller and no live model yet. |
| U7 | "Include a text description that … explain[s] the features and functionality" | Devpost description | Drafted + proofread (English) | Phase 7 | NOT STARTED |
| U8 | "demonstration video … less than two (2) minutes … footage … running in a web browser … Entrant explaining … uploaded … publicly visible on YouTube" | <2-min YouTube video + script | Video length < 120 s; public link; shows browser; narrated | Phase 7 | NOT STARTED |
| U9 | "must not include third party trademarks, or copyrighted music or other material unless the Entrant has permission" | Original/licensed assets only in video | Asset provenance checklist | Phase 7 | NOT STARTED |
| U10 | "Provide one or more screenshots of your website." | ≥1 screenshot of the live site | Screenshot(s) attached | Phase 7 | NOT STARTED |
| U11 | "All Submission materials must be in English or … provide an English translation." | All materials in English | Language review | Phase 7 | NOT STARTED |
| U12 | "Optional but encouraged: … tools or services … shared with the community … described and link[ed]" (counts under Potential Impact) | The shared evidence-contract schema / any reusable tooling, published + linked | Link in submission; public repo | Phase 6, 7 | NOT STARTED |

## E. Testing / access for judges (§4 Testing)

| ID | Rule text (abbrev.) | Deliverable | Verification | Phase gate | Status |
| --- | --- | --- | --- | --- | --- |
| T1 | "make the Project available free of charge and without any restriction, for testing … until the Judging Period ends." | No login, no paywall. Judges bring their own LLM keys: "Judges will have their own LLM keys. Fallback is optional." That is an organizer comment, SOURCED from `docs/validation/2026-12-15-devpost-discussions.txt` lines 7-10. It is not a rule, and rules line 106 is unchanged. The BYOK path works with at least two providers. The scripted mode is optional (D-5 revised). | Clean-browser test with no login; BYOK-1 output; deployed BYOK check | Phase 1 gate (BYOK-1), Phase 7 | NOT STARTED |
| T2 | "Judges are not required to test … may judge based solely on the text description, images, and video." | Description/video/screenshots fully self-explanatory | Review for standalone clarity | Phase 7 | NOT STARTED |

## F. Ownership, IP, originality (§4, §7)

| ID | Rule text (abbrev.) | Deliverable | Verification | Phase gate | Status |
| --- | --- | --- | --- | --- | --- |
| O1 | "be the original work of the Entrant, be solely owned by the Entrant, and not violate the IP rights of any other person or entity." | Original code; no employer IP; third-party under license | IP/provenance declaration | Every phase | IN PROGRESS |
| O2 | "may submit … open source software … provided the Entrant complies with applicable open source licenses and … creates software that enhances and builds upon the … open source product." | Runtime/skill used under Apache-2.0 with required notices; substantial original work built on top (4-site investigation mesh) | License-notice audit (row P4); diff showing original work | Phase 1, 7 | NOT STARTED |
| O3 | "must not have been developed … with financial or preferential support from the Sponsor or Administrator." | No Sponsor funding/contract/commercial license for this project | Declaration | Phase 1 | IN PROGRESS |
| O4 | AI coding tools. The rules do not mention them (checked: `docs/hackathon-rules.md` has no reference to AI coding tools or generated code). The relevant text is "Be the original work of the Entrant, be solely owned by the Entrant" (§4) and "An Entrant may contract with a third party for technical assistance to create the Submission provided the Submission components are solely the Entrant's work product and the result of the Entrant's ideas and creativity, and the Entrant owns all rights to them." (§4, Intellectual Property) | AI-assisted development is disclosed in the Devpost description. The entrant reviews, understands and owns every file and makes the design decisions. | Disclosure present in the submission text; review record | Phase 7 | IN PROGRESS (Q6 ANSWERED "Yes", discussions lines 44-47; disclosure still planned) |

## G. Judging (§6)

| ID | Rule text (abbrev.) | Deliverable | Verification | Phase gate | Status |
| --- | --- | --- | --- | --- | --- |
| J1 | "Stage One … pass/fail whether the Project is a conforming open agentic website" | Full spec conformance (see research-report §6) | All interoperability checks pass on deployed URL | Phase 7 | IN PROGRESS. The official `conformance/check_site.mjs` (upstream `0cd82ff`) printed Result: PASS on the deployed DevOps URL, with the real model request SKIPPED (no key), so live model acceptance is NOT confirmed (DV-EV-8). Must be rerun on the final deployment. |
| J2 | "Stage Two … equally weighted: Technological Implementation; Design; Potential Impact; Quality of the Idea" | See `docs/judging-map.md` | Judging-map features present + demonstrated | Phase 6, 7 | NOT STARTED |
| J3 | "Judging may … utilize … automated AI-driven analysis" | Manifests, JSON, and descriptions clear and machine-readable | Lint/validate JSON; plain-language descriptions | Phase 2, 7 | IN PROGRESS. Testing site only: generated JSON files are up to date and the manifest tests pass (TS-EV-1). A reader's judgment of plainness is not checked. |

## H. Conduct / security (rules-wide + §9, §11)

| ID | Rule text (abbrev.) | Deliverable | Verification | Phase gate | Status |
| --- | --- | --- | --- | --- | --- |
| S1 | "content submitted does not contain any viruses, Trojan horses, worms, spyware or other … harmful or malicious code." (§7) | No malicious code; dependency audit | `npm audit`; review | Phase 6, 7 | NOT STARTED |
| S2 | Devpost Terms of Service incorporated by reference (§14) | Comply with Devpost ToS | Review ToS before submit | Phase 7 | NOT STARTED |
| S3 | "Never commit secrets or API keys" (SECURITY.md best practice; also project rule) | No secrets in repo or history; `.env.example` only | Secret scan of working tree + history | Every phase | IN PROGRESS. `tools/repo-checks.mjs` secrets scan exits 0 on the working tree and on each staged diff (TS-EV-1, commit helper output). History is not scanned. `.gitignore` ignores `.env`. |

## I. Otari credits (§4, §8, README)

| ID | Rule text (abbrev.) | Deliverable | Verification | Phase gate | Status |
| --- | --- | --- | --- | --- | --- |
| C1 | "Entrants will receive information on accessing Otari credits upon registration"; README: "first 100 registrants get free Otari credits" | Decide whether Otari is the default inference router; if used, redeem credits per billing page | Research-report §f conclusion; hosting/inference plan | Phase 1, 7 | NEEDS CLARIFICATION. An organizer comment says "apparently all the credits have already been claimed" (discussions lines 266-269). No design depends on them. ENTRANT TO CONFIRM whether credits were received. |

## J. Design decisions (D-1 to D-13)

These are the project's own binding decisions. Rows are keyed `DEC-n` so they do not collide with the date rows `D1` to `D3`. The label in the first column is the decision's `D-n` name used in the steering files. D-1 to D-7 were set by the entrant. D-8 to D-13 were added in Phase 1 and are listed with their rejected alternatives in the Pass 1 gate report. Status is verification status, not "decision recorded": every decision is recorded in `.kiro/steering/`, and none of them is verifiable until the thing it governs exists, except where an evidence file is named.

| ID | Decision | Rule or spec basis | Verification (when it can be proven) | Phase gate | Status |
| --- | --- | --- | --- | --- | --- |
| DEC-1 (D-1) | One submitted URL: DevOps. It passes Stage One alone. Testing, Repo and Tasks are optional peers. | Rules section 4 "the URL to your (public) open agentic web site"; section 6 Stage One. Depends on Q1 and Q4. | DevOps passes `build_network.mjs --check` and `check_partner.mjs`, and the signature scenario still completes with every peer stopped | Phase 3, 5, 7 | NEEDS CLARIFICATION (Q1, Q4 UNANSWERED; safe option in force) |
| DEC-2 (D-2) | Four genuinely different origins. Same-origin hosting is not accepted for the signature scenario. | Spec section 3.4: same-origin hosting is permitted but exercises neither CORS nor the consent card. | Deployed check: four distinct origins, CORS from another origin, the consent card appears for each peer | Phase 7 | NOT STARTED |
| DEC-3 (D-3) | `allowed_peers` holds real origins. `actions.bridge` is present on every site with actions. `agent_mcp.available` is `false` on static sites. No WebMCP claim anywhere. | Skill `bundle_and_hosting.md` (manifest, peer policy); README (WebMCP is future work). | A repo check over every manifest, plus a search for WebMCP claims | Phase 2, 5, 7 | IN PROGRESS. Testing site: the manifest test and `tools/repo-checks.mjs` pass (TS-EV-1). The other three sites do not exist. |
| DEC-4 (D-4) | The official `runtime/` is copied unmodified, with Apache-2.0 attribution. | Rules section 4 (open-source use must comply with licences); Apache-2.0 section 4; skill `SKILL.md` ("Do not edit `runtime/`"). | Byte comparison of each site's `runtime/` with the skill's; `runtime/LICENSE.txt` present | Phase 2, 7 | IN PROGRESS. Testing site: 39 files equal the upstream git blobs at `be495ff`, 0 problems (TS-EV-1). Compared against blobs, not the CRLF working tree. 1 of 4 sites. |
| DEC-5 (D-5, revised 2026-12-15) | BYOK is the judge path. The labelled scripted mode is an OPTIONAL stretch and the first scope cut. No publisher-funded router. Scripted output, if built, is never presented as live AI. See `docs/decisions.md` D-5. | Rules section 4 "Testing" (unchanged). Organizer comment "Judges will have their own LLM keys. Fallback is optional." (discussions lines 7-10, SOURCED, not a rule). Q5 PARTLY answered. | BYOK-1 passes with two providers; if the scripted mode is built, its label shows on every screen with scripted output | Phase 1 gate, Phase 6, 7 | NOT STARTED (BYOK-1 pending) |
| DEC-6 (D-6) | Recommendations are advice only. Consequential actions need an explicit human Approve click. They are declared `irreversible`, and the UI has its own Approve step. | Spec section 3.1 (writes are shown first; the edited runtime does not do this for plain `write`, per skill `SKILL.md`). | A test proves the rollback cannot run without approval, and fails when the gate is removed | Phase 3, 6 | NOT STARTED. The contract already has `advisoryOnly: true` on every recommendation: see EV-3. |
| DEC-7 (D-7) | All data is synthetic and labelled simulated everywhere. | Project rule; employer-independence rule (E2). | Seed-data review; a UI check that every screen shows the SIMULATED badge | Phase 3, 6 | IN PROGRESS: both contract messages require `simulated: true`, and a message with `false` is rejected (EV-3). Testing site only: every seed record set says it is simulated (unit test) and the SIMULATED DATA badge is visible on the deployed page (TS-EV-1, TS-EV-5). The other three sites do not exist. |
| DEC-8 (D-8) | The simulated rollback is not an agent tool. It is registered `irreversible`, absent from `actions.agentTools` and from every agent's `tools`, and runs only from the UI Approve handler. | Supports D-6. Spec section 5 "User-owned writes". | Manifest and network check that the action is not exposed; the approval test (DEC-6) | Phase 3 | VERIFIED for the DevOps site: a unit test (AC-devops-site-8.5), a mutation check, and a browser check that 13 model requests never offered a rollback or approval tool (DV-EV-3, DV-EV-4, DV-EV-5). |
| DEC-9 (D-9) | Star topology: DevOps calls the peers. Peers do not call each other. | Skill `linking.md` limits (4 partner calls and 1 per partner network per message). | The signature scenario makes at most 3 partner calls per message | Phase 5 | NOT STARTED |
| DEC-10 (D-10) | The browser validator is a small hand-written implementation of the 27 keywords the contract uses, with the contract's examples as its conformance corpus. | Spec section 4 advises minimizing third-party scripts on the origin that holds the BYOK key. | The shared validator passes the same examples and mutations that the independent Python check passes | Phase 1 (mesh-foundation), 2 | IN PROGRESS: the browser validator passes the 11 tagged examples, rules S-1 to S-11 and the content policy tests (TS-EV-1). The 45 mutation cases are not yet run through it.  The keyword subset is checked: 27 of 27 used (EV-1). |
| DEC-11 (D-11) | JavaScript with JSDoc and `// @ts-check`. No TypeScript. | Official runtime and examples are plain ES modules. | Repo check that every module starts with `// @ts-check` | Phase 2 | IN PROGRESS. `tools/repo-checks.mjs` passes (TS-EV-1). The template-derived `site.js` is exempt (D-11a). |
| DEC-12 (D-12) | Hand-written SVG charts and the system font stack. No chart library, no web fonts. | Rules section 4 (third-party code needs authorization); spec section 4. | A scan for third-party script and font URLs | Phase 6 | NOT STARTED |
| DEC-13 (D-13) | Shared code is copied into each site with a drift check. It is not an npm package and not a cross-origin import. | Each site must be independently publishable (D-1, D-2). | The drift check exits 0 | Phase 1 (mesh-foundation), 2 | IN PROGRESS. `tools/sync-shared.mjs --check` exits 0 for 1 site and 12 files (TS-EV-1). |

## K. Phase 1 evidence

Evidence files exist for the claims below. Nothing here says a site conforms: no site exists yet. Every claim is about the tooling, the spec or the evidence contract.

| ID | Claim | Evidence file | Result | Status |
| --- | --- | --- | --- | --- |
| EV-1 | `specs/evidence-contract.schema.json` is a valid JSON Schema draft 2020-12 document. All 60 `$ref`s resolve. Only the 27 documented keywords are used. | `docs/validation/2026-12-14-evidence-contract-jsonschema.txt` (command `python tools/validate_contract.py`, exit 0, jsonschema 4.26.0) | `check_schema` PASS; 60 refs, 32 definitions, no problems | VERIFIED |
| EV-2 | The 11 tagged examples in `specs/evidence-contract.md` behave as documented: V1-V4 and S1 are accepted, I1-I6 are rejected, each on exactly its tagged keyword. | same file | 11 of 11 as expected | VERIFIED |
| EV-3 | 45 single-defect mutations are rejected for the intended keyword, and 7 valid variants are accepted. This covers the rules in contract section 5 and `simulated: false`. | same file | 45 of 45 rejected; 7 of 7 accepted | VERIFIED. This is one independent engine (Python `jsonschema`). A second engine, and the browser validator, are not yet run. |
| EV-4 | The official `build_network.mjs --check` passes on both official linked examples on this machine. | `docs/validation/phase0/build_check.txt` | exit 0 for each; the clone was unchanged afterwards | VERIFIED (tooling only) |
| EV-5 | The official `check_partner.mjs` passes across two local origins in both forms, and an unknown network name fails closed. | `docs/validation/phase0/check_partner.txt` | exit 0, exit 0, exit 1 as expected | VERIFIED (tooling only) |
| EV-6 | Spec Profile 0.3 differs from 0.2 only in the version line, two repointed links and two typo fixes. The spec file did not change between `a0ceda3` and `be495ff`. | `docs/validation/phase0/spec_diff_fd_a0.txt`, `spec_diff_a0_head_stat.txt` (empty), `spec_history.txt` | The diff has 5 hunks. The later `--stat` is empty. | VERIFIED. That the differences are editorial is a reading of the saved diff. |
| EV-7 | The skill, runtime, scripts and examples all post-date the spec commit. `skills/` has no files at `fd872b9`. 449 commits follow it. | `docs/validation/phase0/after_fd_summary.txt` | "files: 0" at `fd872b9`; 449 commits | VERIFIED |

**Not yet verified, so no row above claims them:** that a model can produce valid contract JSON (O-1 to O-5 in `specs/evidence-contract.md` section 11); that the browser validator and the validator rules S-1 to S-11 hold; every property of a site, since none exists.

**Development tool recorded for P4.** `jsonschema` 4.26.0 (MIT licence) was installed with `python -m pip install --user jsonschema` on the developer's machine for `tools/validate_contract.py`. It is dev-only. No site imports it and it is not in the repository.

## L. Phase 2 evidence (Testing site)

Every row is about the Testing site, a peer. None says the mesh or the submitted DevOps URL conforms. The tested commits are in each file's header. The offline checks were rerun at `accdf19` on a clean tree. The deployed checks ran at `8006e5d`, and that tree was dirty only because of the evidence files themselves. No file under `sites/` has changed since `8006e5d` (`git diff --stat 8006e5d HEAD -- sites/` is empty, 2026-12-18), so the deployed site equals the committed one. The history secret scan is `docs/validation/2026-12-18-secret-scan-history.txt`.

| ID | Claim | Evidence file | Result | Status |
| --- | --- | --- | --- | --- |
| TS-EV-1 | Offline checks: runtime equals upstream blobs (39 files); `shared/` copies match; schema module and seed match their generators; repo checks (banned APIs, secrets, placeholders, third-party, python, manifest, ts-check); official `build_network.mjs --check`; 57 unit and component tests; mutation check | `docs/validation/2026-12-18-testing-site-checks-final.txt` (command `node tools/run-checks.mjs testing-site`, node v24.18.0, commit `accdf19`, tree clean). An earlier run at `eb5d6a5` is `2026-12-15-testing-site-checks.txt`. | 8 of 8 exit 0; 57 of 57 tests pass; 5 of 5 removed safeguards make a test fail | VERIFIED |
| TS-EV-2 | Deployment of the Testing site to Cloudflare Pages (H-7) | `docs/validation/2026-12-15-testing-deploy.txt` | deploy log of commit `8006e5d` | VERIFIED (a log, not a behavior check) |
| TS-EV-3 | Deployed checks HT-1 to HT-10: 200 over HTTPS with no interstitial; `Access-Control-Allow-Origin: *` on the six public files only; sandbox CSP; 404; both `check_partner.mjs` forms against the deployed URL | `docs/validation/2026-12-15-testing-deployed-ht.txt` (command `node tools/deployed-checks.mjs --base https://deliveryos-testing.pages.dev ...`) | 25 of 25 PASS | VERIFIED. The bridge returns a 308, which `check_partner.mjs` reports as a warning and follows. |
| TS-EV-4 | A real Chrome on another origin calls the Testing network: consent card names the host and shows at most 140 characters; the bridge frame loads after the 308; a validated response returns; declining sends nothing | `docs/validation/2026-12-15-e2e-linking-local.txt`, `2026-12-15-e2e-linking-deployed.txt` | local and deployed all PASS (deployed: 16 of 16) | VERIFIED with a scripted router and a fake key. No live model was used. |
| TS-EV-5 | Page smoke on the deployed page: 16 runs, SIMULATED badge, charts with table alternatives, injection test name shown as plain text, honest requests-served view, assistant asks for a key, no overflow at 360 px, no CSP violations, no console errors | `docs/validation/2026-12-15-e2e-page-deployed.txt` | 19 of 19 PASS | VERIFIED. Keyboard and screen-reader checks are NOT TESTED. |
| TS-EV-7 | The DevOps origin in the Testing bridge `callerOrigins` is owned by the entrant: the Pages project `deliveryos-devops` exists with the domain `deliveryos-devops.pages.dev` | `docs/validation/2026-12-18-devops-project-reserved.txt` (wrangler 4.173.1, create exit 0, then project list) | project listed with that exact domain | VERIFIED. The two test origins stay for now and must be removed before final submission (SEC-20-cleanup, `docs/decisions.md` section 8). |
| TS-EV-6 | BYOK-1: a live model answers on a static site with OpenRouter and with Anthropic direct | none yet | OpenRouter Connect worked, then free models returned HTTP 429. Anthropic direct untested. The entrant accepted Phase 2 with BYOK-1 OPEN: it must pass before final submission, does not block Phase 3, and no money is to be spent (`docs/decisions.md` section 9). | NOT VERIFIED |

## M. Phase 3 evidence (DevOps site)

Every row is about the DevOps site, https://deliveryos-devops.pages.dev, deployed from commit `bba4d2b` (Direct Upload, H-2a). The final checks ran at `2386883` on a clean tree. `git diff --name-status bba4d2b HEAD -- sites/` is empty (`2026-12-18-devops-site-unchanged.txt`), so the deployed site equals the committed one. Every browser run used a SCRIPTED router with a fake key: NO live AI was used, and none of these rows says a model answered. Health score and scripted visitor mode are CUT (DV-D2).

| ID | Claim | Evidence file (`docs/validation/2026-12-18-...`) | Result | Status |
| --- | --- | --- | --- | --- |
| DV-EV-1 | Offline suite: runtime equals upstream blobs at `be495ff` (39 files), `shared/` copies match, schema module current, repo checks, official `build_network.mjs --check`, 79 unit tests (46 DevOps + 33 foundation), 15 mutation checks | `devops-site-checks.txt` (`node tools/run-checks.mjs devops-site`) | 7 of 7 steps exit 0 | VERIFIED. The 4 build warnings are explained in DV-D6. |
| DV-EV-2 | Deployment and deployed checks HT-1 to HT-10: 200 over HTTPS, `Access-Control-Allow-Origin: *` on the public files only, sandbox CSP, 404, both `check_partner.mjs` forms | `devops-deploy.txt`, `devops-deployed-ht.txt` | deploy exit 0; 25 passed, 0 failed | VERIFIED |
| DV-EV-3 | DevOps unit and component tests, including the rollback refusals (no record, rejected, pending, expired, used, mismatched, changed evidence, second click, two clicks at once, untrusted call), peer failure paths, injection containment | `devops-unit.txt` | 46 passed, 0 failed | VERIFIED |
| DV-EV-3b | Mutation checks: removing each of 15 safeguards makes a test fail, the gate included | `devops-mutation.txt`, `testing-mutation-phase3.txt` | 15 of 15 and 5 of 5 caught, files restored | VERIFIED |
| DV-EV-4 | Real Chrome, full flow, scripted router: nothing is sent to a partner before the visitor answers, the consent card names the host, Testing's answer is validated, a script-dispatched Approve click does nothing, a real click opens the irreversible dialog, the rollback is labelled SIMULATED, no rollback or approval tool is ever offered to the model (13 requests) | `devops-e2e-local.txt` | 40 passed, 0 failed | VERIFIED with a scripted router and the deployed Testing peer |
| DV-EV-5 | Real Chrome, the visitor declines the runtime's partner consent card: no partner model call is made, the recorder stores a synthesized `consent_declined` response, and the RCA names Testing as missing | `devops-e2e-decline.txt` | 37 passed, 0 failed | VERIFIED, scripted router |
| DV-EV-6 | The deployed DevOps page in real Chrome with no router: SIMULATED badge, 7 screens, peer check reads the live Testing manifest, injected log line shown as plain text, simulated rollback flow, the assistant boots and asks for a key, no CSP violations, no console errors. The scripted-router assistant part was NOT run on the deployed page (its CSP blocks 127.0.0.1 on purpose). | `devops-e2e-deployed.txt` | 29 passed, 0 failed | VERIFIED, scripted router |
| DV-EV-7 | Files that must not be public are not served: debug file, tests, `.wrangler`, `.git`, `.env`, `.gitkeep`, `package.json` | `devops-deployed-absent.txt` | 12 paths, all 404 | VERIFIED. The Testing site serves `/.gitkeep` (200, empty): `testing-deployed-absent.txt`. |
| DV-EV-8 | Official Stage One check `conformance/check_site.mjs` (upstream `0cd82ff`) on the deployed URL, no key | `devops-stage1-official.txt` | Result: PASS. P2 (a real model accepts the request) SKIPPED. P4 INFO. P5 PASS. | VERIFIED for what it covers. Live model acceptance NOT TESTED. |
| DV-EV-9 | Runtime copy against current upstream `main` | `devops-runtime-vs-upstream.txt` | 33 of 39 files identical, 6 differ (`llm.js`, `runner.js`, `README.md`, `engine.js`, `remote.js`, `mcp.js`) | VERIFIED as a comparison. NOT updated (DV-D9). |
| DV-EV-10 | `build_network.mjs --check` with the current upstream script on the DevOps files | `devops-build-check-upstream.txt` | exit 0, same 4 warnings | VERIFIED |
| DV-EV-11 | Secrets: the upload folder (95 files) and the whole git history (32 commits) | `devops-secret-scan-upload.txt`, `devops-secret-scan-history.txt` | upload: 0 matches. History: 6 matches, all the fake key `sk-test-not-a-real-key`: two test files and four lines in three notes that quote it (a repository search for the key-shaped text found only those) | VERIFIED for key shapes only |
| DV-EV-12 | Known false positives of the strict `approve_action` content signal | `devops-content-policy-probe.txt` | 8 samples, as expected; 3 plain sentences flagged, attack text still flagged | VERIFIED (DV-D7) |
| DV-EV-13 | Earlier runs on `9179685`, recovered after the shell outage | `devops-recovered-*-9179685.txt` | e2e 40, 37 and 29 passed; Stage One PASS | Historical only. Superseded by DV-EV-4 to DV-EV-8. |
| DV-EV-14 | BYOK-1 and any live-model behavior of the DevOps site | none | never run | NOT VERIFIED (BYOK-1 OPEN) |

Rows left unchanged with a reason: P1, P2, U2, U3, U5, U6, J3, DEC-1, DEC-3, DEC-4, DEC-6, DEC-7 keep their Phase 2 text, because the DevOps part of each needs the live model, the other two peers, or the final deployment and is not yet proven. DV-EV-1 to DV-EV-8 are the evidence to cite when they are updated. The health score rows stay NOT STARTED (DV-D2).

## N. Phase 4 evidence (Repo site)

Every row is about the Repo site, https://deliveryos-repo.pages.dev, or the Testing and DevOps redeployments of the same session. Deployed from commit `701c77d` by `tools/stage-deploy.mjs` (committed files only, no tests). The checks ran at `2f82b93`, `0d2e506` for the DevOps browser runs, on a clean tree. Browser runs use a SCRIPTED router: no live AI ran, and no row says a model answered. Repo and Tasks are not wired into the DevOps assistant as partner tools yet (Phase 5), so the DevOps-to-Repo path is proven with the DevOps composer, registry and validator, and with a real-browser caller on a staged test copy. Files are `docs/validation/2026-12-18-<name>.txt`.

| ID | Claim | Evidence | Result | Status |
| --- | --- | --- | --- | --- |
| RP-EV-1 | Offline suite: runtime equals upstream blobs (39 files), shared copies, schema module, repo checks, official `build_network.mjs --check`, foundation plus 20 Repo tests, mutation check | `repo-site-checks` | 7 of 7 steps exit 0; 8 safeguards caught (5 Repo, 3 shared) | VERIFIED |
| RP-EV-2 | Deployment of Repo, and redeployment of Testing (no test origins) and DevOps (request summary fix), from committed files | `repo-deploy`, `testing-redeploy`, `devops-redeploy` | exit 0 each | VERIFIED. Testing and DevOps headers say dirty only because `docs/STATUS.md` was edited. |
| RP-EV-3 | Deployed headers and `check_partner.mjs` in both forms for Repo, with the DevOps origin as the caller | `repo-deployed-ht` | 25 passed, 0 failed | VERIFIED |
| RP-EV-4 | The same for Testing and DevOps after the redeploy | `testing-deployed-ht-phase4`, `devops-deployed-ht-phase4` | 25 and 25 passed | VERIFIED |
| RP-EV-5 | Non-public files are not served: Repo 12 of 12 paths, DevOps 12 of 12 | `repo-deployed-absent`, `devops-deployed-absent-phase4` | all 404 | VERIFIED |
| RP-EV-5b | The same on Testing | `testing-deployed-absent-phase4` | 11 of 12 paths 404. `/.gitkeep` answered 200 with an empty body from the CDN cache (`cf-cache-status: HIT`). The new deployment is in the upload list without it, and the same path with a query string gives 404. | NOT VERIFIED until the cache entry expires. A recheck at 16:22 UTC gave the same result (`testing-deployed-absent-recheck`). |
| RP-EV-6 | The Testing bridge lists the DevOps origin only | unit test AC-testing-site-4.1, `testing-site-checks-phase4`, and the deployed `bridge-actions.js` (no test origin) | 8 of 8 steps exit 0 | VERIFIED |
| RP-EV-7 | Real Chrome, a caller on the DevOps test origin calls the Repo peer: consent card names the host and shows at most 140 characters, the bridge frame loads, the response passes the shared validator, PR-LED-87 is `likely_cause`, PR-LED-88 is `correlated`, the injected commit message is not repeated, declining sends nothing | `repo-linking-local`, `repo-linking-stage` | 15 passed, 0 failed (staged TEST COPY of Repo that also accepts `http://127.0.0.1:8101`; never deployed) | VERIFIED, scripted router |
| RP-EV-8 | The same check on the Testing peer after the bridge change | `testing-linking-local-phase4` | 15 passed, 0 failed | VERIFIED, scripted router |
| RP-EV-9 | DevOps browser checks at the production origin against the deployed Testing and Repo manifests | `devops-e2e-local-phase4`, `devops-e2e-decline-phase4`, `devops-e2e-deployed-phase4` | 40, 37 and 29 passed, 0 failed | VERIFIED, scripted router |
| RP-EV-10 | Official Stage One check, upstream `0cd82ff6903be79df42efb6abe1b42741f71594b`, on Repo and on DevOps (redeployed), no key | `repo-stage1-official`, `devops-stage1-official-phase4` | Result: PASS for both. P2 (a real model accepts the page's request) SKIPPED. | VERIFIED for what it covers. Live model NOT TESTED. |
| RP-EV-11 | Secrets: the three upload folders and the whole history | `repo-secret-scan-upload`, `testing-secret-scan-upload-phase4`, `devops-secret-scan-upload-phase4`, `phase4-secret-scan-history` | uploads 0 matches. History 8 matches, all the fake key `sk-test-not-a-real-key` (two tests and notes that quote it). | VERIFIED for key shapes only |
| RP-EV-12 | Live-model measurement of Repo (`causalClaim` correctness, at least 10 requests) | none | not run | NOT TESTED (BYOK-1 OPEN) |

Rows left unchanged: P1, P2, U2, U3, U6, J3, DEC-3 and DEC-4 keep their earlier text. RP-EV-1 to RP-EV-10 are the evidence to cite for the Repo parts when they are updated.

## O. Phase 5 evidence (Tasks site, peer wiring, runtime update)

All four sites run the unmodified runtime of upstream commit `3655714f0182f834c561b78ba012a9c604b569c1` (RT-D1). Tasks, Testing and Repo are deployed from `41584c1`, DevOps from `4a55266`; no file of the first three changed in between. Checks ran at `4a55266` on a clean tree. Browser runs use a SCRIPTED router: no live AI ran. Files are `docs/validation/2026-12-26-<name>.txt`.

| ID | Claim | Evidence | Result | Status |
| --- | --- | --- | --- | --- |
| P5-EV-1 | Offline suites for the four sites: runtime bytes, shared copies, schema, repo checks, official build check, unit tests, mutation checks | `<site>-site-checks` | all steps exit 0; 150 distinct tests (33 shared, 52 DevOps, 24 Testing, 20 Repo, 21 Tasks); every mutation caught | VERIFIED |
| P5-EV-2 | Deployment of the four sites from committed files | `<site>-deploy-phase5` | deployed | VERIFIED |
| P5-EV-3 | Headers, CORS, bridge and both `check_partner.mjs` forms, four sites | `<site>-deployed-ht` | 25 passed, 0 failed each. Warning: the host redirects `action-bridge.html` to `action-bridge`, which the runtime follows. | VERIFIED |
| P5-EV-4 | Non-public files are not served, four sites, including Testing `/.gitkeep` (closes RP-EV-5b) | `<site>-deployed-absent` | 12 paths, 0 failed each | VERIFIED |
| P5-EV-5 | A caller calls Testing, Repo and Tasks in real Chrome through consent and the bridge | `<site>-linking-local`, `-stage` | 15 passed, 0 failed each, on staged test copies | VERIFIED, scripted router |
| P5-EV-6 | DevOps consults Testing, Repo and Tasks, one consent card each, carries validated evidence forward, and reports all three as missing when declined | `devops-e2e-local`, `-decline`, `-deployed` | 47, 41 and 29 passed. The deployed-page run has no router and does not run the assistant. | VERIFIED, scripted router |
| P5-EV-7 | Official Stage One check at the pinned commit, four sites, no key | `<site>-stage1-official` | PASS, 26 criteria PASS each, no FAIL or WARN. INFO: P2 SKIPPED (no key, no real model request) and P4 (no agent can call an irreversible action). | VERIFIED for what it covers. Live model NOT TESTED. |
| P5-EV-8 | Secrets: four upload folders and the whole history | `<site>-secret-scan-upload`, `secret-scan-history`, `secret-scan-review` | uploads 0 matches. History: 9 matching lines, 10 tokens, every one the exact fake test key. | VERIFIED for key shapes only |
| P5-EV-9 | Runtime update from `be495ff` to the pin | `runtime-update`, P5-EV-1 | 8 runtime files changed upstream | VERIFIED |
| P5-EV-10 | Any live-model behavior | none | never run | NOT VERIFIED (BYOK-1 OPEN) |

## P. Phase 6 evidence (cross-site integration)

Only DevOps changed (instructions, XS-D2) and it was redeployed from `58eb179`; the three peers are unchanged since Phase 5. Browser runs use a SCRIPTED router: no live AI ran. Faults are applied to the Repo partner only. Files are `docs/validation/2026-12-26-p6-<name>.txt`.

| ID | Claim | Evidence | Result | Status |
| --- | --- | --- | --- | --- |
| P6-EV-1 | DevOps offline suite after the instruction change | `devops-site-checks` | 7 of 7 steps exit 0 | VERIFIED |
| P6-EV-2 | Deployment; headers and `check_partner.mjs` for all four sites; non-public files on DevOps | `devops-deploy`, `<site>-deployed-ht`, `devops-deployed-absent` | 25 of 25 per site; 12 of 12 paths | VERIFIED |
| P6-EV-3 | Three peers, consent accepted and declined, simulated rollback after a trusted click | `devops-e2e-local`, `-decline`, `-deployed` | 47, 41 and 29 passed, 0 failed | VERIFIED, scripted router |
| P6-EV-4 | Through the real runtime: peer unreachable, policy denial, off-contract answer, prompt injection, deadline and late answer. Each ends partial, names Repo as missing with its code, keeps the other two answers | `devops-fault-unreachable`, `-denied`, `-invalid`, `-injection`, `-timeout` | 43 to 44 passed, 0 failed each | VERIFIED, scripted router |
| P6-EV-5 | Official Stage One on the DevOps URL | `devops-stage1-official` | PASS: 26 PASS, 0 FAIL, INFO P2 (SKIPPED, no key) and P4 | VERIFIED for what it covers |
| P6-EV-6 | Secrets: DevOps upload folder and history | `devops-secret-scan-upload`, `secret-scan-history` | upload 0; history 9 matching lines, the same count reviewed in P5-EV-8 as the fake test key | VERIFIED for key shapes only |
| P6-EV-7 | BYOK-1, Stage One P2, live tool use and live partner calls | `byok-options` | no live model was called | NOT VERIFIED (BYOK-1 OPEN) |

## Q. Fixes after the first live-model runs (XS-D3)

All four sites redeployed from `6785998`. Files are `docs/validation/2026-12-26-p6b-<name>.txt`. The five fault paths were not rerun: their recorder code did not change (P6-EV-4).

| ID | Claim | Evidence | Result | Status |
| --- | --- | --- | --- | --- |
| P6B-EV-1 | Offline suites, deployed headers and partner checks, non-public files, four sites | `<site>-site-checks`, `-deployed-ht`, `-deployed-absent` | all exit 0 | VERIFIED |
| P6B-EV-2 | DevOps browser checks: allow, decline, deployed page | `devops-e2e-local`, `-decline`, `-deployed` | all exit 0 | VERIFIED, scripted router |
| P6B-EV-3 | Official Stage One, four sites, no key | `<site>-stage1-official` | exit 0, P2 SKIPPED | VERIFIED for what it covers |
| P6B-EV-4 | Secrets: four upload folders and history | `<site>-secret-scan-upload`, `secret-scan-history` | uploads 0 matches; history holds the known fake test key | VERIFIED for key shapes only |
| P6B-EV-5 | Live model: one standalone reply with tool data (Testing, OpenRouter) | `2026-12-26-p6-byok-options` | correct against the seed | OBSERVED; BYOK-1 still OPEN (no completed partner call, one provider) |

## R. BYOK-1 result (live models, entrant's browser)

| ID | Claim | Evidence | Result | Status |
| --- | --- | --- | --- | --- |
| R-EV-1 | BYOK-1: two providers answer with tool data, and one live partner answer passes validation | `2026-12-26-p6-byok-options` (entrant's screenshots and pastes) | OpenRouter and Google AI Studio standalone; Google partner call DevOps to Testing accepted | PASSED, OBSERVED. A three-partner live investigation is NOT TESTED; one of two validated-stage live answers was quarantined. |

## Gray areas requiring organizer clarification

Posted on the Devpost discussion board as one forum topic with four questions ([forum topic 46206](https://cognizant-agenticweb.devpost.com/forum_topics/46206-questions-on-eligibility-multi-site-submissions-ai-tools-and-default-inference)). Posted 2026-12-15. The wording in the table below is the **posted wording**, quoted from the entrant's paste. The log, with the full verbatim post and reply tracking, is `docs/organizer-qa.md`. Q1, Q3 and Q4 are UNANSWERED. Q5 is PARTLY answered and Q6 is ANSWERED, both by organizer comments in other entrants' threads (`docs/validation/2026-12-15-devpost-discussions.txt`, an entrant-copied file). Q2 was withdrawn (the rules answer it).

| ID | Post | Question | Status |
| --- | --- | --- | --- |
| Q1 | P2 | Can a submission be one primary URL for a network of several open agentic websites, where the primary site conforms on its own and the others are optional peers it can call? | UNANSWERED. Safe option: DevOps passes alone (DEC-1). |
| Q3 | P1 | If an entrant works for the Sponsor or a Partner but builds the project on their own time, on their own equipment, using only the public repo and public docs, is that entrant an Employee Entrant (Employee Prize only), and is anything else required to remain eligible? | UNANSWERED. Safe option: Employee Prize only, no employer or non-public resources. |
| Q4 | P2 | Are peer sites assessed separately for Stage One? | UNANSWERED. Safe option: build and check all four to the same standard. |
| Q5 | P4 | Since the project must be free and unrestricted for judges, is it acceptable to offer (a) a clearly labeled scripted or mock mode with no key, or (b) a publisher-funded default router (e.g. using the Otari credits), with visitor BYOK as an optional extra? Are there limits on how Otari credits may be used? | PARTLY ANSWERED, in other entrants' threads: "Judges will have their own LLM keys. Fallback is optional." (discussions lines 7-10); "all the credits have already been claimed" (lines 266-269). Not answered: the funded router and credit limits. Design: BYOK is the judge path, the scripted mode is optional, no proxy (DEC-5 revised). |
| Q6 | P3 | Are AI-assisted coding tools allowed, provided the entrant reviews the code, owns the result and follows all licenses? | ANSWERED: "Yes" (discussions lines 44-47, another entrant's thread, unconditional). AI-assisted development is still disclosed (our own choice) (O4). |
