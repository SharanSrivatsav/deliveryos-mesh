---
inclusion: always
---

# Hackathon compliance

These rules bind every task. Source: `docs/hackathon-rules.md` (official rules). Tracking: `docs/compliance-matrix.md`. If anything here disagrees with the rules file, the rules file wins. Report the conflict.

## Dates (corrected)

| Event | When |
| --- | --- |
| Submission Period **starts** | Wednesday, November 11, 2026, 8:00 pm PT |
| Submission Period **ends** | Monday, January 11, 2027, 8:00 am PT (9:30 pm IST). The submission cannot be changed after this (rules section 5). |
| Judging Period | Monday, January 11, 2027, 10:00 am PT to Monday, January 18, 2027, 5:00 pm PT |
| Winners announced | On or around Tuesday, January 19, 2027, 8:00 am PT |
| **Our internal deadline** | **Monday, January 4, 2027**: deployed, video recorded, submission entered. This leaves a week. |

The Project must be available free of charge and without any restriction until the Judging Period ends (rules section 4, "Testing"). All four sites stay public, with no login, through January 18, 2027, 5:00 pm PT.

## What is judged

- **Stage One, pass or fail:** is the Project a conforming open agentic website? The submitted DevOps URL must pass on its own (D-1).
- **Stage Two, four equal criteria:** Technological Implementation, Design, Potential Impact, Quality of the Idea. Ties break in that order (rules section 6), so protect Technological Implementation first.
- Judging may use automated AI analysis (rules section 6). Manifests, JSON and descriptions are plain and literally true.

## What must be submitted

A public URL that contains a conforming `.json` network file, a `runtime`, an interface for users or agents, and optionally an LLM and key configuration interface; a text description; a demonstration video under 2 minutes on YouTube, publicly visible, showing the browser, with the entrant explaining it and no third-party trademarks or copyrighted music; one or more screenshots; all in English. Details: `docs/submission-checklist.md`.

## Rules that bind every task

1. **Spec target.** MVP Profile 0.2 (commit `fd872b9`), compatible with 0.3 (`a0ceda3` is editorial only, checked with `git diff`).
2. **Original work, solely owned** (rules section 4). Open source is allowed under its license, and we must "build upon" it. The runtime is Apache-2.0 and is copied unmodified with its license file. The original work is the four agent networks, the evidence contract, the investigation and health logic, and the interfaces.
3. **Newly created during the Submission Period.** The repo's first commit is after November 11, 2026. Do not import older private code.
4. **Third-party SDKs, APIs and data need authorization under their terms.** Before adding any, record the license or terms in `docs/decisions.md`. If unsure, stop and ask. We plan no third-party SDK at all.
5. **No secrets in the repo or history.** No keys in client code.
6. **No broken-promise features.** Nothing in the UI, README, description or video may describe behavior the deployed site lacks.

## Employee Entrant constraints

The entrant is a Cognizant employee. Cognizant is the Sponsor (rules section 2). Per rules section 3, Employee Entrants "are eligible to win the Employee Prize only". Per section 4, "Employee Entrants may not submit a Project developed as part of their job duties or using Sponsor or Partner resources that are not available to all Entrants."

In practice:

- Build on personal time, on a personal machine, with personal accounts.
- Use **no employer code, data, systems, credentials, accounts, documents or confidential material**. Not as a source, a template, a test fixture or an example.
- Use no Sponsor or Partner resource that is not generally available. Partners include Mozilla (Otari) and AWS (rules section 2). Use only public plans and accounts. Do not use internal credits, early access or staff-only tiers. Otari credits count only if obtained through the public registration route.
- Seed data is invented from scratch. People, companies, repositories and products are fictional. No real company or employer names or logos appear anywhere, including the video.
- Do not describe the project as an employer deliverable. Do not discuss it in employer channels.

## Questions to the organizers

Posted on the Devpost discussion board as one forum topic with four questions ([forum topic 46206](https://cognizant-agenticweb.devpost.com/forum_topics/46206-questions-on-eligibility-multi-site-submissions-ai-tools-and-default-inference)). Logged in `docs/organizer-qa.md`.

Organizer comments in other entrants' threads answer Q6 and partly answer Q5. They come from an entrant-copied file, `docs/validation/2026-12-15-devpost-discussions.txt`. Where no answer exists, we design for the safe option.

**Judges bring their own keys.** "Judges will have their own LLM keys. Fallback is optional." That is SOURCED from an organizer comment (discussions file lines 7-10). It is not a rule, and rules line 106 is unchanged. BYOK is the judge path (D-5 revised, `docs/decisions.md`).

| Q | Post | Topic | Safe option we build to meanwhile |
| --- | --- | --- | --- |
| Q1 | P2 | One submitted URL for a four-site mesh | DevOps passes Stage One alone and works with every peer down |
| Q3 | P1 | Employee Prize and resource rules | Employee Prize only. No employer resources. No Sponsor or Partner resource that is not public |
| Q4 | P2 | Must peers pass Stage One individually? | Build and check all four sites to the same standard |
| Q5 | P4 | Default inference: scripted mode, publisher-funded router, Otari credit limits. **PARTLY ANSWERED.** | BYOK is the judge path, gated by BYOK-1. The scripted mode is an OPTIONAL stretch and the first scope cut. No funded proxy. No design depends on Otari credits, which are all claimed (discussions lines 266-269) |
| Q6 | P3 | Are AI coding tools allowed? **ANSWERED: yes** (discussions lines 44-47) | Disclose AI-assisted development in the submission. The entrant reviews and owns every file |
## How the compliance matrix stays true

1. Every task in a spec names the matrix rows it advances.
2. A row becomes `VERIFIED` only when evidence is saved at `docs/validation/<date>-<id>.txt`, holding the command, the exit code, the tested commit and the output. Reading code is not evidence.
3. The matrix row, the evidence file and the change that earned it are committed together.
4. A rules violation is a blocker, not a trade-off. Mark the row `BLOCKED` and stop.
5. Every phase gate report lists the relevant rows with their evidence. A row with no proof stays `NOT STARTED` or `IN PROGRESS`.
6. Before each milestone, check the official repo for a published validation script (the README says one is coming) and run it.

## Never

Push without asking. Mark a row verified without proof. Claim WebMCP. Present simulated data as real. Present scripted output as live AI. Ship a BYOK path that has not passed BYOK-1 with at least two providers. Let hosting lapse before January 18, 2027, 5:00 pm PT.
