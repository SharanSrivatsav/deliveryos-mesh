# Organizer Q&A log

Questions posted to the organizers on the Devpost discussion board, and what came back. All four are in **one forum topic**: [forum topic 46206](https://cognizant-agenticweb.devpost.com/forum_topics/46206-questions-on-eligibility-multi-site-submissions-ai-tools-and-default-inference).

- **Posted:** 2026-12-15. The entrant gave the date as "15-12-26", read here as day-month-year.
- **Provenance of the text below:** the entrant pasted it into the working session. The assistant has **not** read it from the topic. An automated fetch of the topic returned HTTP 403 (Forbidden) on 2026-12-14 (UTC), so the assistant also cannot see any replies.
- **Status:** all four are **UNANSWERED**, as reported by the entrant. Until a reply exists, we design for the safe option listed with each question. Silence is not permission.

The Q numbers are the ones used in `docs/compliance-matrix.md` and `docs/research-report.md` section k. P1 to P4 are items 1 to 4 of the topic, and they map like this:

| Item | Topic | Q numbers |
| --- | --- | --- |
| P1 | Employee eligibility | **Q3** |
| P2 | Multi-site submissions. Two questions in one item. | **Q1** (one primary URL for a network) and **Q4** (are peers assessed separately for Stage One) |
| P3 | AI coding tools | **Q6** |
| P4 | Default inference for judges, and Otari credit limits | **Q5** |

(Q2 was withdrawn. It asked for the deadline time, which the rules answer: the Submission Period ends Monday, January 11, 2027, 8:00 am PT.)

## Status

| Item | Q | Date posted | Link | Status | Safe option in force |
| --- | --- | --- | --- | --- | --- |
| P1 | Q3 | 2026-12-15 | [topic 46206](https://cognizant-agenticweb.devpost.com/forum_topics/46206-questions-on-eligibility-multi-site-submissions-ai-tools-and-default-inference) | **UNANSWERED** | Employee Prize only. No employer resources. No Sponsor or Partner resource that is not public. |
| P2 | Q1 | 2026-12-15 | same topic | **UNANSWERED** | DevOps passes Stage One alone. Peers are optional. DevOps works with every peer down. |
| P2 | Q4 | 2026-12-15 | same topic | **UNANSWERED** | All four sites are built and checked to the same standard. |
| P3 | Q6 | 2026-12-15 | same topic | **UNANSWERED** | The entrant reviews and understands every file and owns the result. All licences are followed. AI-assisted development is disclosed in the submission (our own choice, see Q6). |
| P4 | Q5 | 2026-12-15 | same topic | **UNANSWERED** | The labelled scripted mode is the default no-key path. A publisher-funded router is an optional add-on that nothing depends on. BYOK is always available. No design depends on Otari credits. |

## The post, verbatim

Title: **Questions on eligibility, multi-site submissions, AI tools and default inference**

> Hi organizers,
>
> Four quick questions:
>
> 1. Employee eligibility: If an entrant works for the Sponsor or a Partner but builds the project on their own time, on their own equipment, using only the public repo and public docs, is that entrant an Employee Entrant (Employee Prize only), and is anything else required to remain eligible?
>
> 2. Multi-site submissions: Can a submission be one primary URL for a network of several open agentic websites, where the primary site conforms on its own and the others are optional peers it can call? Are peer sites assessed separately for Stage One?
>
> 3. AI coding tools: Are AI-assisted coding tools allowed, provided the entrant reviews the code, owns the result and follows all licenses?
>
> 4. Default inference for judges: Since the project must be free and unrestricted for judges, is it acceptable to offer (a) a clearly labeled scripted or mock mode with no key, or (b) a publisher-funded default router (e.g. using the Otari credits), with visitor BYOK as an optional extra? Are there limits on how Otari credits may be used?
>
> Thanks!

The earlier draft wording in this repository (for example in `docs/research-report.md` section k) was **not** what was posted. The posted text above governs. Where the posted question is narrower or different from what the design needs, it is noted below.

## Questions

### Q3 (item 1): Employee eligibility

Posted: *"If an entrant works for the Sponsor or a Partner but builds the project on their own time, on their own equipment, using only the public repo and public docs, is that entrant an Employee Entrant (Employee Prize only), and is anything else required to remain eligible?"*

- **Rule text.** Section 3: Employee Entrants "are eligible to win the Employee Prize only." Section 4: "Employee Entrants may not submit a Project developed as part of their job duties or using Sponsor or Partner resources that are not available to all Entrants."
- **What the posted question does not mention.** It names the public repo and public docs only. The project also uses public hosting, public model providers and an AI coding assistant. The Q3 reply may not cover those. A reply that says "anything else required" lists extra conditions will be taken at its word, and a reply that is silent on them does not settle them.
- **Accounts to confirm (entrant).** Every account used for this project is a personal account: hosting, model providers, GitHub, and the coding assistant. None is provided, paid for or administered by the employer. One of the tools (Kiro) is, to my knowledge, made by Amazon Web Services, which the rules list as a Partner (section 2). That is UNVERIFIED here. A public product available to everyone should be fine, but the account must be the entrant's own.
- **Safe option.** Target the Employee Prize only. Use no employer resources and no non-public Sponsor or Partner resource (`.kiro/steering/hackathon-compliance.md`).
- **If the answer is unfavorable.** A rules violation is a blocker. Stop and ask the entrant.
- **Reply:** none yet.

### Q1 (item 2, first question): One primary URL for a network

Posted: *"Can a submission be one primary URL for a network of several open agentic websites, where the primary site conforms on its own and the others are optional peers it can call?"*

- **Why it matters.** The rules ask for "the URL to your (public) open agentic web site" (section 4). The signature scenario needs three other origins.
- **Safe option.** D-1: DevOps carries the whole of Stage One by itself. Nothing in DevOps depends on a peer being up.
- **If the answer is no.** DevOps would need a working investigation without peers: the scripted mode plus built-in evidence, with the peer calls shown as an optional extension. That reduces the cross-site demonstration and needs a design decision from the entrant.
- **Reply:** none yet.

### Q4 (item 2, second question): Are peers assessed separately?

Posted: *"Are peer sites assessed separately for Stage One?"*

- **Safe option.** Build all four sites to the same standard: `build_network.mjs --check` and `check_partner.mjs` in both directions. The extra cost is small because they share one toolchain.
- **Reply:** none yet.

### Q6 (item 3): AI coding tools

Posted: *"Are AI-assisted coding tools allowed, provided the entrant reviews the code, owns the result and follows all licenses?"*

- **What the rules say.** The rules file has no mention of AI coding tools or generated code (checked by searching it). The relevant clauses are about originality and ownership.
  - Section 4, Submission ownership: "Be the original work of the Entrant, be solely owned by the Entrant, and not violate the IP rights of any other person or entity."
  - Section 4, Intellectual Property: "An Entrant may contract with a third party for technical assistance to create the Submission provided the Submission components are solely the Entrant's work product and the result of the Entrant's ideas and creativity, and the Entrant owns all rights to them."
- **What the posted question does not ask.** It does not ask whether AI use must be **disclosed**. Disclosing AI-assisted development in the Devpost description is therefore our own choice, made for transparency. It is not waiting on this reply.
- **Safe option.** The entrant reviews and understands every file, makes the design decisions and owns the result. Nothing is copied from another project. Third-party code carries its licence (the Apache-2.0 runtime is credited). AI-assisted development is disclosed.
- **If the answer is no.** A rules violation is a blocker. Stop and ask the entrant before any further code is written.
- **Reply:** none yet.

### Q5 (item 4): Default inference for judges, and Otari credits

Posted: *"Since the project must be free and unrestricted for judges, is it acceptable to offer (a) a clearly labeled scripted or mock mode with no key, or (b) a publisher-funded default router (e.g. using the Otari credits), with visitor BYOK as an optional extra? Are there limits on how Otari credits may be used?"*

- **Background.** Spec section 4 allows a default router: "A site MAY publish a default router and model that work without a visitor-supplied key. The site MAY absorb inference cost, authenticate the browser through its own session, or route to infrastructure it controls." The rules say "Entrants will receive information on accessing Otari credits upon registration" (section 4), and the official README limits the free credits to the first 100 registrants.
- **What the posted question does not mention.** A static site can offer a publisher-funded router only through a small proxy that the entrant controls (skill `bundle_and_hosting.md`, "Paying for visitors' model calls"). The post does not describe that mechanism or the "server-side agent runtime" concern. A "yes" to (b) is read as covering the proxy, but if the reply is conditional or silent on the mechanism, ask a follow-up before building it.
- **Safe option (decision D-5).** (a) is the default and needs no proxy. (b) is built only if the reply allows it, and stays an optional add-on that nothing depends on. Scripted output is never presented as live AI. No design depends on Otari credits.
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
