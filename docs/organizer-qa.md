# Organizer Q&A log

Questions posted to the organizers on the Devpost discussion board, and what came back. All four are in **one forum topic**: [forum topic 46206](https://cognizant-agenticweb.devpost.com/forum_topics/46206-questions-on-eligibility-multi-site-submissions-ai-tools-and-default-inference).

- **Posted:** 2026-12-15. The entrant gave the date as "15-12-26", read here as day-month-year.
- **Provenance of the text below:** the entrant pasted it into the working session. The assistant has **not** read it from the topic. An automated fetch of the topic returned HTTP 403 (Forbidden) on 2026-12-14 (UTC), so the assistant also cannot see any replies.
- **Status:** no reply in topic 46206 is known. Organizer replies in **other entrants' threads**, copied by the entrant into `docs/validation/2026-12-15-devpost-discussions.txt`, answer Q6 and partly answer Q5 (see "Organizer replies from an entrant-copied file" below). Q1, Q3 and Q4 are **UNANSWERED**. Where no reply exists, we design for the safe option listed with each question. Silence is not permission.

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
| P3 | Q6 | 2026-12-15 | same topic | **ANSWERED: yes** (in another entrant's thread; discussions file lines 40 and 44-47) | The entrant reviews and understands every file and owns the result. All licences are followed. AI-assisted development is disclosed in the submission (our own choice, see Q6). |
| P4 | Q5 | 2026-12-15 | same topic | **PARTLY ANSWERED** (in other entrants' threads; discussions file lines 7-10, 278-281 and 266-269) | Judges bring their own keys, so BYOK is the judge path (D-5 as revised 2026-12-15). The labelled scripted mode is an optional stretch and the first scope cut. No publisher-funded router is planned. No design depends on Otari credits. |
| (draft) | Q7 | **Not posted.** Drafted 2026-12-15. | none | **UNANSWERED** | No host change after the deadline. During judging, redeploy only to restore what the video and description show, on the same host. |
| (draft) | Q5a | **Not posted.** Drafted 2026-12-15. | none | **UNANSWERED** | BYOK is the judge path (D-5 revised). Q5a matters only if the optional scripted mode is built, and then `mock: true` is used only if gate IP-S1 passes (`docs/inference-plan.md` section 3.5). If the mode is cut, Q5a is withdrawn. |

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
- **Reply:** none. **UNANSWERED.** Related only: the submission form asks "Are you or any of your team members an employee of Cognizant, Mozilla or AWS?", and an organizer made that field optional (discussions file lines 147 and 151-154). The entrant must still answer it truthfully.

### Q1 (item 2, first question): One primary URL for a network

Posted: *"Can a submission be one primary URL for a network of several open agentic websites, where the primary site conforms on its own and the others are optional peers it can call?"*

- **Why it matters.** The rules ask for "the URL to your (public) open agentic web site" (section 4). The signature scenario needs three other origins.
- **Safe option.** D-1: DevOps carries the whole of Stage One by itself. Nothing in DevOps depends on a peer being up.
- **If the answer is no.** DevOps would need a working investigation without peers: the scripted mode plus built-in evidence, with the peer calls shown as an optional extension. That reduces the cross-site demonstration and needs a design decision from the entrant.
- **Reply:** none. **UNANSWERED.** Nothing in the entrant-copied discussions file addresses it.

### Q4 (item 2, second question): Are peers assessed separately?

Posted: *"Are peer sites assessed separately for Stage One?"*

- **Safe option.** Build all four sites to the same standard: `build_network.mjs --check` and `check_partner.mjs` in both directions. The extra cost is small because they share one toolchain.
- **Reply:** none. **UNANSWERED.** The nearest statement is "the Stage 1 check grounds each site on its own page" (discussions file line 214). It describes how a site is checked, not whether peers in a submission are assessed.

### Q6 (item 3): AI coding tools

Posted: *"Are AI-assisted coding tools allowed, provided the entrant reviews the code, owns the result and follows all licenses?"*

- **What the rules say.** The rules file has no mention of AI coding tools or generated code (checked by searching it). The relevant clauses are about originality and ownership.
  - Section 4, Submission ownership: "Be the original work of the Entrant, be solely owned by the Entrant, and not violate the IP rights of any other person or entity."
  - Section 4, Intellectual Property: "An Entrant may contract with a third party for technical assistance to create the Submission provided the Submission components are solely the Entrant's work product and the result of the Entrant's ideas and creativity, and the Entrant owns all rights to them."
- **What the posted question does not ask.** It does not ask whether AI use must be **disclosed**. Disclosing AI-assisted development in the Devpost description is therefore our own choice, made for transparency. It is not waiting on this reply.
- **Safe option.** The entrant reviews and understands every file, makes the design decisions and owns the result. Nothing is copied from another project. Third-party code carries its licence (the Apache-2.0 runtime is credited). AI-assisted development is disclosed.
- **If the answer is no.** A rules violation is a blocker. Stop and ask the entrant before any further code is written.
- **Reply: ANSWERED, yes**, in another entrant's thread. The question "Are participants allowed to use AI coding assistants to build their project?" (discussions file line 40) got the answer "Yes" from Olivier Francon, labelled Manager (lines 44-47). The answer has no conditions and does not mention disclosure. Our disclosure stays our own choice.

### Q5 (item 4): Default inference for judges, and Otari credits

Posted: *"Since the project must be free and unrestricted for judges, is it acceptable to offer (a) a clearly labeled scripted or mock mode with no key, or (b) a publisher-funded default router (e.g. using the Otari credits), with visitor BYOK as an optional extra? Are there limits on how Otari credits may be used?"*

- **Background.** Spec section 4 allows a default router: "A site MAY publish a default router and model that work without a visitor-supplied key. The site MAY absorb inference cost, authenticate the browser through its own session, or route to infrastructure it controls." The rules say "Entrants will receive information on accessing Otari credits upon registration" (section 4), and the official README limits the free credits to the first 100 registrants.
- **What the posted question does not mention.** A static site can offer a publisher-funded router only through a small proxy that the entrant controls (skill `bundle_and_hosting.md`, "Paying for visitors' model calls"). The post does not describe that mechanism or the "server-side agent runtime" concern. A "yes" to (b) is read as covering the proxy, but if the reply is conditional or silent on the mechanism, ask a follow-up before building it.
- **Safe option (decision D-5).** (a) is the default and needs no proxy. (b) is built only if the reply allows it, and stays an optional add-on that nothing depends on. Scripted output is never presented as live AI. No design depends on Otari credits.
- **Reply: PARTLY ANSWERED**, in other entrants' threads.
  - "Judges will have their own LLM keys. Fallback is optional." (discussions file lines 7-10, repeated at 278-281)
  - "apparently all the credits have already been claimed" (lines 266-269)
  - Not answered: whether a publisher-funded router is acceptable, the limits on Otari credit use, and the `mock: true` flag (Q5a, drafted).
  - Effect: D-5 is revised (`docs/decisions.md`). BYOK is the judge path, with gate BYOK-1. Scripted mode is an optional stretch and the first scope cut.

## Drafted questions (not posted)

These are drafts for the entrant to post. Nothing here has been sent to the organizers. A draft is UNANSWERED by definition.

### Q7 (draft): Hosting changes and redeploys after the deadline

Draft text: *"May the submitted URL's host change after the deadline, and may we redeploy fixes during judging?"*

- **Status:** UNANSWERED. **Not posted.** Drafted 2026-12-15.
- **Why it matters.** `docs/hosting-plan.md` sections 6 and 7 depend on the answer. The rules do not address either question.
- **Rule text** (line numbers in `docs/hackathon-rules.md`):
  - Line 131: "Once the Submission Period has ended, you may not make any changes or alterations to your Submission, but you may continue to update the Project in your Devpost portfolio."
  - Line 135: "The Sponsor and Devpost may permit you to modify part of your Submission after the Submission Period for the purpose of adding, removing or replacing material that potentially infringes a third party mark or right, discloses personally identifiable information, or is otherwise inappropriate."
  - Line 72: "The Project must be publicly accessible, run consistently in a current web browser, and function as depicted in the video and/or expressed in the text description."
  - Line 106: "The Entrant must make the Project available free of charge and without any restriction, for testing, evaluation and use by the Sponsor, Administrator and Judges until the Judging Period ends."
  - Line 264: "If at any time prior to the deadline, an Entrant or prospective Entrant believes that any term in the Official Rules is or may be ambiguous, they must submit a written request for clarification."
- **What is ambiguous.** Line 131 bars changes to the Submission, which includes the URL (line 81). It does not say whether the live site behind that URL may be redeployed, or moved to another host at the same URL, during judging. Lines 72 and 106 require the site to keep working until the Judging Period ends.
- **Deadline for asking.** Line 264 requires the request before the deadline: Monday, January 11, 2027, 8:00 am PT. Post it well before then.
- **Safe option until a reply exists.** Plan no host change after the deadline. During judging, redeploy only to restore behavior the video and description already show, on the same host, and record each redeploy in `docs/validation/`.
- **Reply:** none. The question has not been posted.

### Q5a (draft follow-up to Q5): `mock: true` for the scripted mode

Draft text: *"For a clearly labeled no-key scripted mode, may the submitted site's agent-manifest.json set `llm_router.mock: true` with a scripted router on the site's own origin, given that the official agentify-website skill tells authors to use `mock: false` for a real site? Would that affect Stage One?"*

- **Status:** UNANSWERED. **Not posted.** Drafted 2026-12-15.
- **Revised 2026-12-15 (D-5 revised).** Judges bring their own keys, and the scripted mode is an optional stretch and the first scope cut. Post this question only if the entrant keeps the scripted mode. Otherwise withdraw it, as Q2 was.
- **Why it matters.** A scripted mode, if built, needs `mock: true` (`docs/inference-plan.md` sections 3 and 3.5). The skill's `references/bundle_and_hosting.md`, "The manifest", says "`mock: false` for a real site". Declaring the scripted router `publisher_funded` instead would tell visitors the site pays for an AI, which is false.
- **Relation to Q5.** Q5 asks whether a "clearly labeled scripted or mock mode" is acceptable at all. Q5a asks about the manifest flag that mode needs. Post it as a follow-up in the same topic.
- **Safe option until a reply exists.** Build no scripted mode. BYOK is the judge path. If the entrant keeps the scripted mode, use `mock: true` with full labeling only if IP-S1 passes. If a reply says it affects Stage One, stop and decide with the entrant before changing any design.
- **Reply:** none. The question has not been posted.

## Reply log

Add one row per reply, newest first. Quote the reply. Do not paraphrase away conditions.

**Replies have not been checked by the assistant.** The topic returned HTTP 403 to an automated fetch on 2026-12-14 (UTC). "UNANSWERED" in this file is the entrant's report, not something the assistant observed. Check the topic and add any reply here.

| Date of reply | Q | Author | Link | Quoted reply | Effect on the design |
| --- | --- | --- | --- | --- | --- |
| about 14 hours before capture | Q5 | Olivier Francon (Manager) | none: entrant-copied file, lines 7-10 and 278-281 | "Judges will have their own LLM keys. Fallback is optional." | D-5 revised: BYOK is the judge path, scripted mode optional |
| about 14 hours before capture | Q5 | Olivier Francon (Manager) | none: lines 266-269 | "...apparently all the credits have already been claimed." | No design used credits. Entrant to confirm whether credits were received. |
| about 15 hours before capture | none (video) | Olivier Francon (Manager) | none: lines 254-257 | "A clear voiceover is enough..." | Video plan may use a voiceover |
| 20 minutes before capture | none (Stage One, hosting) | Noravee (Manager) | none: lines 183-216 | See block R7 below | Stage One follows the spec, not `build_network.mjs`. Consistent with H-8. |
| 4 days before capture | none (Stage One, validation script) | Noravee (Manager) | none: lines 233-245 | See block R8 below | Official script unpublished. Confirmation needed before irreversible actions. Current runtime needed. |
| 6 days before capture | Q3 (related only) | Paul Edward Jarratt (Manager) | none: lines 151-154 | "Apologies, we have now made this field optional." | Answer the employee field truthfully |
| 12 days before capture | none (video language) | Olivier Francon (Manager) | none: lines 106-109 and 140-143 | "I confirm Arabic narration with English subtitles is acceptable." | None |
| 15 days before capture | none (open source) | Olivier Francon (Manager) | none: lines 68-74 | "No need to open source your repo." | A public repo is not required |
| 21 days before capture | none (video) | Olivier Francon (Manager) | none: lines 28-32 | "voice over is fine..." | Video plan may use text-to-speech |
| 21 days before capture | Q6 | Olivier Francon (Manager) | none: lines 44-47 | "Yes" | Q6 ANSWERED |

"Before capture" is relative to when the entrant copied the page. The file records no capture time, so absolute dates are UNVERIFIED.

## Organizer replies from an entrant-copied file

**Label: from an entrant-copied file, no URL or capture time.**
- **Source.** The source is `docs/validation/2026-12-15-devpost-discussions.txt`. Its first line says: "Copied by entrant from Devpost discussions on 2026-12-15 (manual copy-paste, no URLs, no capture time)".
- **Line numbers** below refer to that file, including that first line.
- **Who counts as an organizer.** The only marker in the file is the word "Manager" after a name. The file does not define it.
- **Where the replies were posted.** None of these replies was posted in our topic 46206. They answer other entrants' questions.
- **What the assistant checked.** The assistant could not check any of this against Devpost (HTTP 403).

**R1. Lines 7-10** (also 278-281). Reply to "Will judges test with their own API key?" (line 2):
```text
Olivier Francon
Olivier Francon Manager   •   about 14 hours ago

Judges will have their own LLM keys. Fallback is optional.
```

**R2. Lines 28-32.** Reply about text-to-speech narration (lines 12-24):
```text
Olivier Francon
Olivier Francon Manager   •   21 days ago

Clarification: voice over is fine. Feel free to use a text-to-speech voiceover tool.
The "not AI generated" rule applies to the images themselves: we want to see real footage of the project running in a browser, and NOT an AI generated video of a website.
```

**R3. Lines 44-47.** Reply to "Are participants allowed to use AI coding assistants to build their project?" (line 40):
```text
Olivier Francon
Olivier Francon Manager   •   21 days ago

Yes
```

**R4. Lines 68-74.** Reply about a public source repo (lines 53-64):
```text
Olivier Francon
Olivier Francon Manager   •   15 days ago

1. Yes that's enough. No need to open source your repo.
2. N/A: no repo is required
3. N/A: no repo is required
We've updated the Resources FAQ to remove "as long as your project itself is open source".
```

**R5. Lines 106-109** (also 140-143). Reply about Arabic narration (lines 78-103):
```text
Olivier Francon
Olivier Francon Manager   •   12 days ago

I confirm Arabic narration with English subtitles is acceptable. Thanks!
```

**R6. Lines 151-154.** Reply about the employee checkbox on the submission form (lines 146-147):
```text
Paul Edward Jarratt
Paul Edward Jarratt Manager   •   6 days ago

Apologies, we have now made this field optional.
```

**R7. Lines 183-216.** Reply about coded-tool bundles and the Stage 1 check (lines 159-179):
```text
Noravee
Noravee Manager   •   20 minutes ago

Hi! Thanks for reading the spec so closely.

**1. Will coded tools pass the Stage 1 check?** Yes. The spec makes coded tools optional (§2.2, §3.3, §5), and the check follows the spec, not `build_network.mjs`.

- The check warns only when a network has a coded tool (an entry with `class`) but the manifest declares no `coded_tools.bundle`.
- A coded tool that an agent lists counts as the site's grounded capability.

`build_network.mjs --check` is the agentify-website skill's build check, not the conformance check. It's stricter because the skill's template is made for hosts like GitHub Pages, where coded tools can't run. You can write your network file without it.

Before you choose coded tools, three things to know:

- **Hosting.** The sandbox needs `runtime/sandbox-worker.js` served with a Content-Security-Policy header. "Static hosting" in `skills/agentify-website/references/bundle_and_hosting.md` explains how. GitHub Pages can't send that header, so there the tool is refused. If nothing else grounds the page, the page check then fails.
- **The calling site needs the header too.** The worker comes from the site the visitor is on. So the city's coded tool runs only if the utility's site also sends the header, and the city must serve its bundle with CORS.
- **No network access, public code.** The tool runs in the visitor's browser and can't make network requests. Its bundle is public. It can check the address against data inside the bundle, but not against the city's own records.

For the private field to reach the tool, two rules must name it:

- the utility's calling agent, in `allow.to_downstream.sly_data`;
- the coded tool's own entry, in its `allow` block. In this runtime a coded tool gets only the fields its entry names.

**2. Is MCP with `http_headers` the recommended way?** No. sly_data reaches an MCP server only as HTTP headers, from `sly_data.http_headers[]`. Those are for the server's credentials, such as an auth token. They aren't a way to pass data. The MCP tool's arguments are what the model writes, so an address sent that way would go through the model.

To pass the address without the model seeing it, use a site action on the city's site:

- The city registers an action whose `slyData.reads` names the field, and the city's agent lists it.
- The utility's calling agent forwards the field with `allow.to_downstream.sly_data`.
- The call runs on the city's own page through the action bridge, so it can use the city's own backend. The model sees only the result.
- The harbor tours example (`examples/harbor_tours_agentified/bridge/`) passes a private booking code this way. See "Keep private values from the model" in `skills/agentify-website/references/site_actions.md`.
- Offer the action, or another tool, on the city's own page too, since the Stage 1 check grounds each site on its own page.

A coded tool works as well, with the hosting points in part 1.
```

**R8. Lines 233-245.** Reply about the official Stage One check, the actions block and the validation script (lines 220-227):
```text
Noravee
Noravee Manager   •   4 days ago

1. Neither. build_network.mjs --check and check_partner.mjs are the agentify skill's build and test helpers. They still catch a lot, as the README says, but build_network.mjs also enforces the skill's own conventions, so it can flag things the spec allows. The official Stage 1 check is the validation script the README promises. It isn't in the repo yet. Participants and judges will run the same script.

2. No actions.json is required, and the spec defines no such file. The spec asks a site to register each action with the browser runtime, with its handler (§1.2, §3.1). With the reference runtime, put an actions block in agent-manifest.json:
- "version": 1
- "module": a script on your own origin that exports registerActions
- "agentTools": the actions your agents may call. Each one becomes a website_ tool.
- "bridge": "./bridge/action-bridge.html", if other sites will call your network. Without it, a calling site waits 10 seconds, asks its visitor to open a popup, and your network never runs.
Start from the skill's templates/agent-manifest.json, templates/site-actions.js and references/site_actions.md. List each website_ in the tools of every agent that calls it, and the skill's build adds the matching toolbox entry to the network file. A copy of runtime/ from before 11 December stops such an agent with "Duplicate website tool", so you, and any site that calls yours, need the current one. Set each action's effect carefully, since Stage 1 checks that the page asks before an irreversible one.

3. An official validation script will be in this repo before the challenge deadline, as the README says. We can't give a date yet. You run it on your site's URL, and its guide lists what Stage 1 checks. We'll announce it when it's in. After that, it changes only for critical bug fixes, each announced.
```

**R9. Lines 254-257.** Reply about narration and video length (lines 249-250):
```text
Olivier Francon
Olivier Francon Manager   •   about 15 hours ago

A clear voiceover is enough. Video should be less that 2 minutes. There's no minimum length requirement.
```

**R10. Lines 266-269.** Reply about where to enter the Otari credit email (lines 261-262):
```text
Olivier Francon
Olivier Francon Manager   •   about 14 hours ago

Clicking the link takes you to the otari.ai page where you can redeem the voucher in your account, but apparently all the credits have already been claimed.
```

Official Rules line 262 (`docs/hackathon-rules.md`) says the Official Rules prevail over discrepancies in other Hackathon materials. These replies are treated as organizer interpretations, not rule changes.

## Independence declaration

**Dated:** 2026-12-15

**Status: entrant's declaration. Not verified.** The assistant cannot check who owns or pays for any account or device, and has no evidence either way. It is recorded as given.

> All accounts and equipment used for this project are personally owned and paid for by the entrant: the GitHub account, Kiro, the laptop, hosting and model-provider accounts. Nothing was provided or paid for by the entrant's employer. I received no Otari credits, so none are used.

**Corrected 2026-12-27** on the entrant's statement: the 2026-12-15 wording said Otari credits were used. The entrant received none.

**Why it is recorded.** It bears on question Q3 and on the Employee Entrant rows E1 and E2 in `docs/compliance-matrix.md`. Rules section 4: "Employee Entrants may not submit a Project developed as part of their job duties or using Sponsor or Partner resources that are not available to all Entrants."

**Notes for the entrant (the assistant's notes, not part of the declaration)**

1. **Otari credits wording.** The declaration says the credits are "provided to all entrants on registration". The official README says: "Hackathon registrants get free Otari credits (limited to the first 100 registrants)." The rules say: "Entrants will receive information on accessing Otari credits upon registration" (section 4). These do not say the same thing. Please check the declaration's wording against what you actually received. Q5 asks about limits on the credits and is UNANSWERED. The repository records no use of Otari credits so far.
2. **Accounts not yet created.** No hosting or model-provider account is recorded in this repository yet, because `docs/hosting-plan.md` and `docs/inference-plan.md` are not written. The declaration is read as covering accounts created later. Each plan will record, per account, who owns it and that it is personal.
3. **Kiro.** To my knowledge Kiro is made by Amazon Web Services, which the rules list as a Partner (section 2). That is UNVERIFIED here. The declaration says the Kiro account is personally owned and paid for, which is the relevant fact.
4. **If asked to prove it.** Rules section 8 makes any prize subject to verification of "the identity, qualifications and role of the potential winner". The entrant should be able to show personal ownership and payment for these accounts if asked. Keep those records privately. **Do not store them in this repository.**

## How to update this file

- When a reply arrives, add a row to the reply log, change the item's status to ANSWERED or PARTIALLY ANSWERED, and note the effect on the design.
- Update `docs/compliance-matrix.md` in the same commit. A row that depended on the question leaves NEEDS CLARIFICATION only when the quoted reply supports it.
- If a reply conflicts with a safe option, stop and tell the entrant before changing any design.
