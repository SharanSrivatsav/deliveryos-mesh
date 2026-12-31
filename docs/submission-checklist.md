# DeliveryOS Mesh — Submission Checklist (non-code deliverables)

Derived from `docs/hackathon-rules.md` §4, §6 and §8. Updated 2026-12-27 (IST). Internal deadline: **Monday, January 4, 2027**. Hard deadline: **Monday, January 11, 2027, 8:00 am PT (9:30 pm IST)**; nothing can be changed afterwards (rules §5). Drafts: `docs/submission-drafts.md`. The entrant submits; the assistant does not.

## 1. Devpost form (all entrant actions)

- [ ] Registered on Devpost (Join Hackathon). UNKNOWN to the repository.
- [ ] Public URL: https://deliveryos-devops.pages.dev. Check it in a private window.
- [ ] Text description. DRAFTED, entrant to review.
- [ ] "Created or significantly updated during the Submission Period" paragraph. DRAFTED.
- [ ] YouTube link, visibility Public.
- [ ] At least one screenshot (checklist in the drafts).
- [ ] Testing instructions. DRAFTED. Judges use their own AI key (recommended: Google AI Studio, `gemini-3.5-flash-lite`). The keyless parts are the local rule-based investigation, approval, simulated rollback and peer check.
- [ ] AI-assisted development disclosure. DRAFTED.
- [ ] Optional: link to the evidence contract (needs the licence decision and a public repository).
- [ ] Representative: solo entry, unless the entrant says otherwise.

## 2. Video (rules §4)

- [ ] Under 2:00. Script drafted at about 105 s.
- [ ] Shows the project running in a web browser.
- [ ] The entrant explains it. An organizer reply says "not AI generated" applies to the images; record your own voice.
- [ ] No third-party trademarks or copyrighted music. No key field or personal browser content on screen.
- [ ] Shows only what works. A one-message, three-partner live run has succeeded once; record it live and do not splice another run.
- [ ] Public on YouTube, checked signed out. In English.

## 3. Hosting and uptime (through Monday, January 18, 2027, 5:00 pm PT)

- [x] Four Cloudflare Pages projects, public, no login; deployed from committed files.
- [ ] Entrant confirms the account is personal and the plan does not expire in the window.
- [ ] Weekly reachability check until January 18, each saved.
- [x] CORS on the public agent files, checked from another origin (deployed checks).
- Inference: no default key, no proxy, no funded route. Visitors bring their own key.

## 4. Legal and eligibility (rules §3, §4, §8)

- [ ] Employee Entrant: Employee Prize only. Entrant confirms eligible jurisdiction.
- [ ] Originality and sole ownership; no employer code, data or resources. Declaration in `docs/organizer-qa.md` (corrected: no Otari credits received).
- [ ] Upstream licences: `runtime/LICENSE.txt` and NOTICE files kept (checked by the site suites).
- [x] Our own code's licence: Apache-2.0 (`LICENSE`, decision LIC-1).
- [ ] Provider terms: the entrant accepts Google's and any other provider's terms for their own key.
- [x] RULES-1: the entrant's saved rules page matches our copy (`docs/validation/2026-12-27-rules-live.txt`).
- [ ] Winner verification forms only if selected.

## 5. Language

- [ ] Description, narration, instructions, captions and product copy in English.

## 6. Dry run by January 4

- [ ] Private window, no keys: keyless path from the testing instructions.
- [ ] Private window, own key: one message, three cards; screen shows the validated answers.
- [x] Failure paths (unreachable, denial, invalid, injection, late) through the real runtime with a scripted model, Repo partner.
- [x] Rollback cannot run without the approval click (unit tests, mutation checks, browser).
- [x] Official check output saved in `docs/validation/`.
- [ ] Every compliance-matrix row verified or explicitly left open with a reason.

## Removed as stale

No-key AI inference and a funded or scripted default (not built). Delivery health score (cut). Scripted visitor mode (cut). A full three-partner live run (never shown).
