# DeliveryOS Mesh — Submission Checklist (non-code deliverables)

Derived from `docs/hackathon-rules.md` §4 (Submission Requirements), §6 (Judging), §4 (Testing). Internal deadline: **January 4, 2027**, which leaves a week for deployment, video and submission. Hard deadline per rules §1: the Submission Period ends **Monday, January 11, 2027, 8:00 am PT (9:30 pm IST)**. The Submission cannot be changed after that (rules §5). See compliance-matrix row D1.

Each item: owner action, acceptance test, status.

## 1. Devpost submission form

- [ ] **Register on Devpost** at cognizant-agenticweb.devpost.com (Join Hackathon). Rules §4. — *Status: NOT STARTED*
- [ ] **Public site URL** entered (DeliveryOS DevOps). Must be HTTPS, publicly reachable, no login. Acceptance: open in a clean browser/incognito with no saved keys; it loads and works. — *NOT STARTED*
- [ ] **Text description** of features and functionality. Acceptance: explains the problem, the four-site mesh, the autonomous investigation, evidence/inference separation, human approval; names that all data is simulated; readable without watching the video. — *NOT STARTED*
- [ ] **"Significantly updated during Submission Period" explanation** (rules §4 New & Existing). Acceptance: one short paragraph; git history supports it. — *NOT STARTED*
- [ ] **YouTube video link** (public, unlisted is not "publicly visible" — use Public). — *NOT STARTED*
- [ ] **Screenshot(s)** of the website attached (≥1). — *NOT STARTED*
- [ ] **Testing instructions** for judges (how to run the signature scenario with no key). — *NOT STARTED*
- [ ] **Optional: link to shared tool/service** (e.g., the evidence-contract schema) for Potential Impact. — *NOT STARTED*
- [ ] **Representative** named if this is a team/org submission (else solo). — *NOT STARTED*

## 2. Demonstration video (rules §4)

- [ ] Length **< 2:00** (judges may stop at 2 min). Acceptance: file/stream duration < 120 s. — *NOT STARTED*
- [ ] Shows the **project running in a web browser**. — *NOT STARTED*
- [ ] **Entrant explains** the project (voice or on-screen narration). — *NOT STARTED*
- [ ] **No third-party trademarks, copyrighted music, or other material without permission.** Acceptance: music is original/royalty-free with license on file; no competitor logos; UI shows only own branding + clearly-licensed assets. — *NOT STARTED*
- [ ] Uploaded to **YouTube, set Public**; link tested in incognito. — *NOT STARTED*
- [ ] **English** (or English translation provided). — *NOT STARTED*

### Video script outline (target ≤ 110 s to leave margin)
1. **0:00–0:12 — Hook / problem.** A production deployment failed; an engineer normally opens CI, tests, repo, and tasks by hand. (State on-screen: all data simulated.)
2. **0:12–0:25 — What it is.** DeliveryOS Mesh: four independent open agentic websites; DevOps is the incident commander; Testing, Repo, Tasks are peers it can call.
3. **0:25–0:40 — Discovery + peer selection.** DevOps reads peers' published capabilities and chooses whom to consult, showing the reasoning (does not call everyone).
4. **0:40–1:05 — Live investigation.** Real cross-site requests to Testing/Repo/Tasks; findings stream into the timeline with timestamps; evidence vs. inference labels (VERIFIED_FACT / AGENT_FINDING / ASSUMPTION / PREDICTION).
5. **1:05–1:20 — Consolidated RCA + delivery health.** Root cause, confidence, delivery risk; show one failure path (a peer unreachable → partial result, states what's missing).
6. **1:20–1:35 — Human approval.** Approve the simulated rollback; audit log entry appears. Emphasize nothing consequential runs without the click.
7. **1:35–1:50 — Close.** Conformance to the open agentic web spec; mesh network view; where to try it (no key needed).

## 3. Hosting ownership and uptime (rules §4 Testing; compliance rows D2, T1)

- [ ] **Record for each of the four sites:** host provider, account owner, plan/tier, whether the tier can sleep/expire, custom domain or provider subdomain. — *NOT STARTED*
- [ ] **Uptime plan** guaranteeing reachability through **Jan 18, 2027, 5:00 pm PT** (no cold-start login, no trial expiry inside the window). — *NOT STARTED*
- [ ] **Default inference route** so judges need no key: provider, proxy location, account owner, spending cap, per-visitor rate limit, model allow-list. Keys never in client code. — *NOT STARTED*
- [ ] **BYOK** available as the optional extra (rules U5). — *NOT STARTED*
- [ ] **CORS** verified from a different origin on all public agent files. — *NOT STARTED*

## 4. Legal / eligibility paperwork (rules §3, §4, §8)

- [ ] **Employee Entrant status** confirmed; targeting **Employee Prize only** (compliance E1). — *NOT STARTED*
- [ ] **Originality & sole ownership** declaration; no employer IP/resources (E2, O1, O3). — *NOT STARTED*
- [ ] **Open-source license compliance**: Apache-2.0 notices retained for the runtime/skill; NOTICE/attribution preserved; changed files marked (research-report §j). — *NOT STARTED*
- [ ] **Third-party provider ToS**: confirm authorized use of any LLM provider/API/data (P4). — *NOT STARTED*
- [ ] Be ready for **winner verification forms** (W-9/W-8BEN etc., rules §8) if selected. — *NOT STARTED (post-judging)*

## 5. English-language check (rules §4 Language)

- [ ] Description, video narration, testing instructions, screenshots' captions, and all in-product copy are in English. — *NOT STARTED*

## 6. Pre-submission dry run (by Jan 4, 2027)

- [ ] Open the submitted URL in a **fresh incognito profile, no keys**; run the signature scenario end to end. — *NOT STARTED*
- [ ] Trigger and show **each failure path** (peer unreachable, timeout, schema-invalid response, policy denial, prompt-injection attempt). — *NOT STARTED*
- [ ] Confirm **rollback cannot execute without the approval click** (automated test + manual). — *NOT STARTED*
- [ ] Save all official check-script output to `docs/validation/`. — *NOT STARTED*
- [ ] Verify every **compliance-matrix** row is VERIFIED with evidence, or explicitly waived. — *NOT STARTED*
