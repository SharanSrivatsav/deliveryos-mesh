# DeliveryOS Mesh — Hackathon Compliance Matrix

Source of truth: `docs/hackathon-rules.md` (Open Agentic Web Challenge Official Rules), read in full on 2026-12-14. Spec conformance is tracked separately in `docs/research-report.md` against `worldwide_agentic_web_mvp_spec.md` at commit `fd872b9` (MVP Profile 0.2).

Status legend: NOT STARTED · IN PROGRESS · VERIFIED (ran a check and saw it pass) · BLOCKED · NEEDS CLARIFICATION.

All rows are NOT STARTED at Phase 0 except where this document records a Phase 0 finding. "Verified" requires saved evidence under `docs/validation/`.

> Note on dates: `docs/hackathon-rules.md` §1 reads "Submission Period: Wednesday, November 11, 2026 (8:00 pm Pacific Time) – Monday, January 11, 2027 (8:00 am Pacific Time)". The Submission Period **starts** Wednesday, November 11, 2026, 8:00 pm PT and **ends Monday, January 11, 2027, 8:00 am PT (9:30 pm IST)**. The Judging Period runs January 11, 2027, 10:00 am PT – January 18, 2027, 5:00 pm PT.

## A. Dates and timing (§1)

| ID | Rule text (abbrev.) + section | Deliverable that satisfies it | Verification | Phase gate | Status |
| --- | --- | --- | --- | --- | --- |
| D1 | "Submission Period: Wednesday, November 11, 2026 (8:00 pm Pacific Time) – Monday, January 11, 2027 (8:00 am Pacific Time)" (§1); "Once the Submission Period has ended, you may not make any changes or alterations to your Submission" (§5) | All submission materials entered on Devpost before Monday, January 11, 2027, 8:00 am PT (9:30 pm IST); internal deadline January 8, 2027 | Devpost submission timestamp screenshot | Phase 7 | NOT STARTED |
| D2 | "Judging Period: … – Monday, January 18, 2027 (5:00 pm Pacific Time)" (§1); Testing: "available free of charge and without any restriction … until the Judging Period ends" | All four sites publicly reachable, no login, through Jan 18 2027 5:00 pm PT | Uptime log + clean-browser reachability check dated within judging window | Phase 7 | NOT STARTED |
| D3 | "Winners Announced: on or around Tuesday, January 19, 2027" (§1) | None (informational) | n/a | n/a | VERIFIED (no action) |

## B. Eligibility (§3)

| ID | Rule text (abbrev.) + section | Deliverable | Verification | Phase gate | Status |
| --- | --- | --- | --- | --- | --- |
| E1 | "Employees of the Sponsor, the Partners … Employee Entrants are eligible to win the Employee Prize only." (§3) | Entrant self-identifies as Cognizant (Sponsor) employee; targets Employee Prize | Written confirmation from entrant of employment status | Phase 1 | NEEDS CLARIFICATION (confirm Cognizant = Sponsor employee status and that Employee Prize is the only eligible prize) |
| E2 | "Employee Entrants may not submit a Project developed as part of their job duties or using Sponsor or Partner resources that are not available to all Entrants." (§4 Financial/Preferential Support) | Project built on entrant's own time, only with resources available to all entrants (public repo, own machine, own/BYOK keys, public hosting) | Declaration in README + provenance notes; no employer code/data/accounts | Every phase | IN PROGRESS (design intent recorded; must hold through build) |
| E3 | "Individuals who are residents of … a country … where the laws of the United States or local law prohibits participating" excluded (§3) | Entrant confirms eligible jurisdiction | Entrant confirmation | Phase 1 | NEEDS CLARIFICATION (confirm entrant jurisdiction) |
| E4 | "must appoint … one individual (the 'Representative')" for a Team/Org (§3, Submission Requirements) | If solo, N/A; if team, named Representative | Submission form | Phase 7 | NOT STARTED |

## C. Project requirements — what to create (§4 Project Requirements)

| ID | Rule text (abbrev.) | Deliverable | Verification | Phase gate | Status |
| --- | --- | --- | --- | --- | --- |
| P1 | "working open agentic website built with standard open web technologies that conforms to the open agentic web specification published at … as of the start of the Submission Period" | DevOps site (submitted URL) conforms to MVP Profile 0.2 | `build_network.mjs --check` + `check_partner.mjs` pass; spec checklist in research-report §6 all pass | Phase 2, 5, 7 | NOT STARTED |
| P2 | "publicly accessible, run consistently in a current web browser, and function as depicted in the video / text description" | Deployed HTTPS site; video and description match live behavior | Clean-browser test; video/behavior parity review | Phase 7 | NOT STARTED |
| P3 | "Projects must be either newly created … or … significantly updated after the start of the Hackathon Submission Period" | Entire repo created during Submission Period; git history shows it | `git log` first commit date ≥ 2026-11-11 | Phase 7 | IN PROGRESS (repo initialized 2026-12; within window) |
| P4 | "If a Project integrates any third-party SDK, APIs and/or data, Entrant must be authorized to use them" | Dependency + provider inventory with license/terms check; only compliant tools | License audit doc; `npm ls` / SBOM; provider ToS review | Phase 1, 5, 7 | NOT STARTED |

## D. Submission requirements — the URL and its contents (§4 Submission Requirements)

| ID | Rule text (abbrev.) | Deliverable | Verification | Phase gate | Status |
| --- | --- | --- | --- | --- | --- |
| U1 | "Provide the URL to your (public) open agentic web site." | One public HTTPS URL for DeliveryOS DevOps | URL resolves over HTTPS from a clean browser | Phase 7 | NOT STARTED |
| U2 | "a publicly accessible conforming `.json` file that describes an agent network and its capabilities" | `agent-manifest.json` + resolved `<network>.network.json`, CORS-enabled | GET returns 200 with `Access-Control-Allow-Origin: *`; parses + validates | Phase 2, 7 | NOT STARTED |
| U3 | "a `runtime` file that can run the agent network in the browser" | `runtime/` copied unchanged from the skill | Site boots and runs the network in-browser | Phase 2, 7 | NOT STARTED |
| U4 | "an interface that allows users or agents to interact with the agent network" | Assistant UI mounted in the DevOps page + the investigation UI | Manual + scripted interaction | Phase 3, 7 | NOT STARTED |
| U5 | "an optional interface that allows users to configure LLMs and keys" | ⚙ AI model settings panel (BYOK), provided by runtime | Panel visible; BYOK path works | Phase 3, 7 | NOT STARTED |
| U6 | "the agent network should be able to interact with the website, optionally with other agentic websites, and/or be called by other agentic websites" | website_* actions + cross-site calls to Testing/Repo/Tasks + bridge so peers can be called | Live cross-site investigation; `check_partner.mjs` both directions | Phase 5, 7 | NOT STARTED |
| U7 | "Include a text description that … explain[s] the features and functionality" | Devpost description | Drafted + proofread (English) | Phase 7 | NOT STARTED |
| U8 | "demonstration video … less than two (2) minutes … footage … running in a web browser … Entrant explaining … uploaded … publicly visible on YouTube" | <2-min YouTube video + script | Video length < 120 s; public link; shows browser; narrated | Phase 7 | NOT STARTED |
| U9 | "must not include third party trademarks, or copyrighted music or other material unless the Entrant has permission" | Original/licensed assets only in video | Asset provenance checklist | Phase 7 | NOT STARTED |
| U10 | "Provide one or more screenshots of your website." | ≥1 screenshot of the live site | Screenshot(s) attached | Phase 7 | NOT STARTED |
| U11 | "All Submission materials must be in English or … provide an English translation." | All materials in English | Language review | Phase 7 | NOT STARTED |
| U12 | "Optional but encouraged: … tools or services … shared with the community … described and link[ed]" (counts under Potential Impact) | The shared evidence-contract schema / any reusable tooling, published + linked | Link in submission; public repo | Phase 6, 7 | NOT STARTED |

## E. Testing / access for judges (§4 Testing)

| ID | Rule text (abbrev.) | Deliverable | Verification | Phase gate | Status |
| --- | --- | --- | --- | --- | --- |
| T1 | "make the Project available free of charge and without any restriction, for testing … until the Judging Period ends." | No login, no paywall, no judge-supplied key required; default inference route funded by entrant with cost controls | Clean-browser test with no key; cost-control config recorded | Phase 7 | NOT STARTED |
| T2 | "Judges are not required to test … may judge based solely on the text description, images, and video." | Description/video/screenshots fully self-explanatory | Review for standalone clarity | Phase 7 | NOT STARTED |

## F. Ownership, IP, originality (§4, §7)

| ID | Rule text (abbrev.) | Deliverable | Verification | Phase gate | Status |
| --- | --- | --- | --- | --- | --- |
| O1 | "be the original work of the Entrant, be solely owned by the Entrant, and not violate the IP rights of any other person or entity." | Original code; no employer IP; third-party under license | IP/provenance declaration | Every phase | IN PROGRESS |
| O2 | "may submit … open source software … provided the Entrant complies with applicable open source licenses and … creates software that enhances and builds upon the … open source product." | Runtime/skill used under Apache-2.0 with required notices; substantial original work built on top (4-site investigation mesh) | License-notice audit (row P4); diff showing original work | Phase 1, 7 | NOT STARTED |
| O3 | "must not have been developed … with financial or preferential support from the Sponsor or Administrator." | No Sponsor funding/contract/commercial license for this project | Declaration | Phase 1 | IN PROGRESS |

## G. Judging (§6)

| ID | Rule text (abbrev.) | Deliverable | Verification | Phase gate | Status |
| --- | --- | --- | --- | --- | --- |
| J1 | "Stage One … pass/fail whether the Project is a conforming open agentic website" | Full spec conformance (see research-report §6) | All interoperability checks pass on deployed URL | Phase 7 | NOT STARTED |
| J2 | "Stage Two … equally weighted: Technological Implementation; Design; Potential Impact; Quality of the Idea" | See `docs/judging-map.md` | Judging-map features present + demonstrated | Phase 6, 7 | NOT STARTED |
| J3 | "Judging may … utilize … automated AI-driven analysis" | Manifests, JSON, and descriptions clear and machine-readable | Lint/validate JSON; plain-language descriptions | Phase 2, 7 | NOT STARTED |

## H. Conduct / security (rules-wide + §9, §11)

| ID | Rule text (abbrev.) | Deliverable | Verification | Phase gate | Status |
| --- | --- | --- | --- | --- | --- |
| S1 | "content submitted does not contain any viruses, Trojan horses, worms, spyware or other … harmful or malicious code." (§7) | No malicious code; dependency audit | `npm audit`; review | Phase 6, 7 | NOT STARTED |
| S2 | Devpost Terms of Service incorporated by reference (§14) | Comply with Devpost ToS | Review ToS before submit | Phase 7 | NOT STARTED |
| S3 | "Never commit secrets or API keys" (SECURITY.md best practice; also project rule) | No secrets in repo or history; `.env.example` only | Secret scan of working tree + history | Every phase | IN PROGRESS (`.gitignore` ignores `.env`) |

## I. Otari credits (§4, §8, README)

| ID | Rule text (abbrev.) | Deliverable | Verification | Phase gate | Status |
| --- | --- | --- | --- | --- | --- |
| C1 | "Entrants will receive information on accessing Otari credits upon registration"; README: "first 100 registrants get free Otari credits" | Decide whether Otari is the default inference router; if used, redeem credits per billing page | Research-report §f conclusion; hosting/inference plan | Phase 1, 7 | IN PROGRESS (Otari is a candidate default router; credits limited to first 100 registrants — availability unconfirmed) |

## Gray areas requiring organizer clarification (carried to research-report §k)

| ID | Question |
| --- | --- |
| Q1 | Is a **multi-site network under one submission URL** acceptable for Stage One, where the submitted DevOps site conforms on its own and the other three are peer agentic websites it calls? (Design decision in master prompt.) |
| Q3 | Employee Prize: confirm Cognizant employment makes the entrant an "Employee Entrant" and that this is the only eligible prize, and that building on personal time with only publicly-available resources satisfies §4 Financial/Preferential Support. |
| Q4 | Do the other three peer sites (Testing/Repo/Tasks) each also need to independently pass Stage One, or does only the submitted URL get judged for conformance? |
| Q5 | Does a publisher-funded default inference proxy (so judges need no key) count as a disallowed "server-side agent runtime," or is it acceptable since agents still execute in the browser? (Spec allows default router; confirm for judging.) |
