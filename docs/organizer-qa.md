# Organizer Q&A log

Questions posted to the organizers on the Devpost discussion board, and what came back. All four questions are in **one forum topic**: [forum topic 46206](https://cognizant-agenticweb.devpost.com/forum_topics/46206-questions-on-eligibility-multi-site-submissions-ai-tools-and-default-inference). Its title, as it appears in the URL, is "Questions on eligibility, multi-site submissions, AI tools and default inference". Until a reply exists, an item is **UNANSWERED** and we design for the safe option listed with it. Silence is not permission.

The Q numbers are the ones used in `docs/compliance-matrix.md` and `docs/research-report.md` section k. They map to the four questions in that topic like this (P1 to P4 are the four questions, not four separate topics, so they share one link and one posting date):

| Post | Topic as posted | Q numbers |
| --- | --- | --- |
| P1 | Employee eligibility, building on own time | **Q3** |
| P2 | One URL for a multi-site network. Are peers assessed separately for Stage One? | **Q1** and **Q4** (one question in the topic that covers both) |
| P3 | Are AI coding tools allowed? | **Q6** (new) |
| P4 | Default inference: scripted mode or a publisher-funded router, and limits on Otari credits | **Q5** |

(Q2 was withdrawn. It asked for the deadline time, which the rules answer: the Submission Period ends Monday, January 11, 2027, 8:00 am PT.)

## Status

| Post | Q | Date posted | Link | Status | Safe option in force |
| --- | --- | --- | --- | --- | --- |
| P1 | Q3 | UNKNOWN: not supplied | [forum topic 46206](https://cognizant-agenticweb.devpost.com/forum_topics/46206-questions-on-eligibility-multi-site-submissions-ai-tools-and-default-inference) | **UNANSWERED** | Employee Prize only. No employer resources. No Sponsor or Partner resource that is not public. |
| P2 | Q1 | UNKNOWN: not supplied | [forum topic 46206](https://cognizant-agenticweb.devpost.com/forum_topics/46206-questions-on-eligibility-multi-site-submissions-ai-tools-and-default-inference) | **UNANSWERED** | DevOps passes Stage One alone. Peers are optional. DevOps works with every peer down. |
| P2 | Q4 | UNKNOWN: not supplied | [forum topic 46206](https://cognizant-agenticweb.devpost.com/forum_topics/46206-questions-on-eligibility-multi-site-submissions-ai-tools-and-default-inference) | **UNANSWERED** | All four sites are built and checked to the same standard. |
| P3 | Q6 | UNKNOWN: not supplied | [forum topic 46206](https://cognizant-agenticweb.devpost.com/forum_topics/46206-questions-on-eligibility-multi-site-submissions-ai-tools-and-default-inference) | **UNANSWERED** | Disclose AI-assisted development in the submission. The entrant reviews, understands and owns every file. |
| P4 | Q5 | UNKNOWN: not supplied | [forum topic 46206](https://cognizant-agenticweb.devpost.com/forum_topics/46206-questions-on-eligibility-multi-site-submissions-ai-tools-and-default-inference) | **UNANSWERED** | The labelled scripted mode is the default no-key path. A publisher-funded router is an optional add-on that nothing depends on. BYOK is always available. No design depends on Otari credits. |

**Link: recorded.** One topic covers all four questions, so the link and the posting date are the same for every row.

**Still needed from the entrant.** The **date posted**, and the **exact wording** of the four questions. Two earlier requests for them returned unfilled templates (`[DATE]`, `[LINK]` and `[PASTE THE EXACT TEXT YOU POSTED, or write "I posted the draft unchanged"]`), and neither "UNKNOWN" nor "I posted the draft unchanged" was written. I also tried to read the topic myself on 2026-12-14 (UTC): an automated fetch returned **HTTP 403 (Forbidden)**, so I could not read the wording, the date or any replies. **It is therefore not established that the wording below is what was posted.** It is draft wording from this repository, kept for context. If the posted text differs, the posted text governs. Do not infer the missing values.

## Questions

### Q3 (post P1): Employee eligibility and resources

Draft wording:

> As a Cognizant (Sponsor) employee building entirely on personal time using only resources available to all entrants (public repo, own hardware, own or BYOK keys, public free-tier hosting), do we correctly fall under the Employee Prize, and does this satisfy the section 4 Financial/Preferential Support restriction?

- **Rule text.** Section 3: Employee Entrants "are eligible to win the Employee Prize only." Section 4: "Employee Entrants may not submit a Project developed as part of their job duties or using Sponsor or Partner resources that are not available to all Entrants."
- **Safe option.** Target the Employee Prize only. Use no employer resources and no non-public Sponsor or Partner resource (`.kiro/steering/hackathon-compliance.md`).
- **If the answer is unfavorable.** A rules violation is a blocker. Stop and ask the entrant.
- **Reply:** none yet.

### Q1 (post P2): One URL, four sites

Draft wording:

> Our submission is one public URL (DeliveryOS DevOps) that conforms to the spec on its own and optionally calls three peer agentic websites we also publish. Is a multi-site mesh under a single submission URL acceptable for Stage One, and are the peer sites judged for conformance individually or only the submitted URL?

- **Why it matters.** The rules ask for "the URL to your (public) open agentic web site" (section 4). Our signature scenario needs three other origins.
- **Safe option.** D-1: DevOps carries the whole of Stage One by itself. Nothing in DevOps depends on a peer being up.
- **If the answer is no.** DevOps would need a working investigation without peers: the scripted mode plus built-in evidence, with the peer calls shown as an optional extension. That reduces the cross-site demonstration and needs a design decision from the entrant.
- **Reply:** none yet.

### Q4 (post P2): Must each peer pass Stage One?

Draft wording:

> Do the other three peer sites (Testing/Repo/Tasks) each also need to independently pass Stage One, or does only the submitted URL get judged for conformance?

- **Safe option.** Build all four sites to the same standard: `build_network.mjs --check` and `check_partner.mjs` in both directions. The extra cost is small because they share one toolchain.
- **Reply:** none yet.

### Q6 (post P3): AI coding tools

New question. Q6 was not in the earlier drafts. The project is being built with an AI coding assistant (Kiro), so this affects us directly.

Draft wording (the posted text was not supplied):

> Are AI coding tools allowed when building a submission, and is there anything we must disclose?

- **What the rules say.** The rules file has no mention of AI coding tools or generated code. The only references to AI are the partner descriptions in section 2 and automated AI-driven analysis as a judging method in section 6 (checked by searching the file). The relevant clauses are about originality and ownership.
  - Section 4, Submission ownership: "Be the original work of the Entrant, be solely owned by the Entrant, and not violate the IP rights of any other person or entity."
  - Section 4, Intellectual Property: "An Entrant may contract with a third party for technical assistance to create the Submission provided the Submission components are solely the Entrant's work product and the result of the Entrant's ideas and creativity, and the Entrant owns all rights to them."
- **Why it is a gray area.** Whether AI-assisted code counts as "the Entrant's work product", and who owns it, is not addressed by the text.
- **Safe option.** Disclose AI-assisted development in the Devpost description. The entrant reviews and understands every file and makes the design decisions. No AI output is accepted without review. Nothing is copied from another project, and third-party code carries its licence (the Apache-2.0 runtime is credited).
- **If the answer is no.** A rules violation is a blocker. Stop and ask the entrant before any further code is written.
- **Reply:** none yet.

### Q5 (post P4): Default inference

Draft wording (this was the proxy-only question before. The post also covers the scripted mode and Otari credits):

> To let judges use the site with no key, we plan a labelled scripted mode, and optionally a small entrant-controlled proxy that injects our provider key server-side while all agents still execute in the browser. Do these conflict with the "no server-side agent runtime" model or any judging rule? Are there limits on how Otari credits may be used?

- **Background.** Spec section 4 allows a default router: "A site MAY publish a default router and model that work without a visitor-supplied key. The site MAY absorb inference cost, authenticate the browser through its own session, or route to infrastructure it controls." The skill documents the proxy setup (`bundle_and_hosting.md`, "Paying for visitors' model calls"). The open question is the judging rules.
- **Otari credits.** The rules say "Entrants will receive information on accessing Otari credits upon registration" (section 4). The official README limits the free credits to the first 100 registrants. Whether an Employee Entrant may use them under the "resources not available to all Entrants" rule is part of this question.
- **Safe option (decision D-5).** The labelled scripted mode is the default no-key path and needs no proxy. A publisher-funded router is built only if the rules and the organizers permit it, and it stays an optional add-on that nothing depends on. Scripted output is never presented as live AI. No design depends on Otari credits.
- **Reply:** none yet.

## Reply log

Add one row per reply, newest first. Quote the reply. Do not paraphrase away conditions.

**Replies have not been checked by the assistant.** The topic returned HTTP 403 to an automated fetch on 2026-12-14 (UTC). "UNANSWERED" in this file is the entrant's report, not something the assistant observed. Check the topic and add any reply here.

| Date of reply | Q | Author | Link | Quoted reply | Effect on the design |
| --- | --- | --- | --- | --- | --- |
| (none yet) | | | | | |

## How to update this file

- When a reply arrives, add a row to the reply log, change the item's status to ANSWERED or PARTIALLY ANSWERED, and note the effect on the design.
- Update `docs/compliance-matrix.md` in the same commit. A row that depended on the question leaves NEEDS CLARIFICATION only when the quoted reply supports it.
- If a reply conflicts with a safe option, stop and tell the entrant before changing any design.
