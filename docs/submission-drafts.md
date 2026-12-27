# Submission drafts (entrant to review and edit; nothing here has been submitted)

Every claim below is meant to match the deployed sites. If a live test changes a fact, change the text.

Submitted URL: https://deliveryos-devops.pages.dev

## Project description

**DeliveryOS Mesh** is four independent open agentic websites that investigate a failed software deployment together.

When a deployment fails, an engineer opens the pipeline, the test reports, the repository and the task tracker one after another and joins the facts by hand. In DeliveryOS Mesh each of those sources is its own website with its own agent and its own records:

- **DevOps** (the submitted site) is the incident commander: pipelines, deployments, incidents, approvals and an audit log.
- **Testing** reports failed and recurring tests.
- **Repo** lists candidate commits and pull requests, and keeps "correlated" apart from "likely cause".
- **Tasks** shows the linked task, its owner role, blockers and workload, with the calculation.

DevOps asks a partner only after you allow that contact. Each answer must pass a strict shared schema before it counts as evidence; an answer that fails is quarantined and the result says what is missing. The assistant advises and records. It has no tool that approves or rolls back anything: a person does that, and the rollback is simulated.

All data is synthetic and labelled simulated. You bring your own AI key; none is included.

Significantly updated during the Submission Period: the whole repository was created in that period; the git history shows it.

## Architecture and what is new

- Static sites on four origins. Agents run in the visitor's browser on the official runtime (Apache-2.0), with its files unmodified. The DevOps page raises the per-message time limit from 90 to 180 seconds.
- Sites talk only through the runtime's partner mechanism and hidden bridge frame: a star, DevOps to three peers, which call nobody.
- A versioned **evidence contract** with facts, findings, assumptions and predictions as distinct labels, each citing records, validated in the browser with duplicate-key, size and prompt-injection checks.
- Evidence moves forward between partners only from accepted answers: failing files go to Repo, pull request ids go to Tasks.
- Human approval is bound to a hash of the evidence the person reviewed; if evidence changes, the approval no longer works.

## Judge testing instructions

**Without a key (about 2 minutes).**
1. Open the DevOps URL. Look at Command Center, Deployments (a failed run with a flagged log line) and Incidents.
2. Live Investigation, INC-0007: press **Run local investigation (rule-based, no AI)**. It contacts no partner.
3. Press **Request approval** on the rollback, then **Approve** and confirm. The result is marked SIMULATED. See Audit Log.
4. Mesh Network: **Check peers now** reads the three partners' published manifests after you allow it.

**With your own key.** Recommended: a Google AI Studio key (free tier) and `gemini-3.5-flash-lite`, which the settings panel selects when you paste a Google key.
1. Assistant, **AI model settings**: paste the key, **Save and start**.
2. Mesh Network: **Check peers now**.
3. Send: `Investigate incident INC-0007 and tell me the likely cause.`
4. Allow each contact card (Testing, Repo, Tasks). Then open Live Investigation: that screen, not the chat, shows what was accepted.

If a partner is missing, the model skipped a step or the partner did not answer. Press **Start a new investigation** and ask one partner at a time: `For incident INC-0007, plan the partners that would help, ask only Testing now, then tell me who is next.`, then `continue`.

## Known limitations

- A live model runs the steps of an investigation. It can skip one, and then that partner's evidence does not arrive and the page says it is missing.
- The DevOps page gives each message 180 seconds (the runtime's own value is 90, and its out-of-time message still says 90). Larger or busy free models may still not finish. One message has asked all three partners successfully in our own live test (Google AI Studio, `gemini-3.5-flash-lite`); earlier live attempts failed or were partial, so it may not work every time.
- The chat reply is written by the model and can be wrong or invented. In one live run it listed findings for a partner it had not contacted. Trust the evidence view, which shows only answers that passed validation.
- Keys are recognised by their prefix. A key of an unrecognised shape goes to the Provider URL in settings, which is Google by default. Set the URL first.
- State lives in the visitor's browser. Nothing runs after the tab closes.
- No screen-reader testing by a person has been done unless the accessibility record says so.
- Data, pipelines and the rollback are simulated.

## AI-assisted development disclosure

This project was built with an AI coding assistant (Kiro) and prompts prepared with an AI orchestrator, under my direction. I made the decisions, reviewed the work and own the result.

## Screenshot checklist

- [ ] Command Center with the SIMULATED DATA badge.
- [ ] Live Investigation with a "validated answer" from deliveryos-testing and its evidence cards.
- [ ] The consent card naming the partner and origin.
- [ ] Approval card and the SIMULATED rollback result.
- [ ] Mesh Network with published capabilities.
No key field, key ending or personal browser content in any image.

## Video script (about 105 seconds; record it yourself, your own voice, no music)

| Time | On screen | Say |
| --- | --- | --- |
| 0:00 | Command Center | "A production deployment failed. Normally I would open four tools and join the facts myself. All data here is simulated." |
| 0:12 | Mesh Network, Check peers now | "Four separate websites. This one asks three others, and only after I allow it. Each publishes what it can do." |
| 0:25 | Assistant, send the one message, Allow three cards (cut the waiting) | "I use my own AI key. One question, and it asks three sites for evidence. I see who is contacted and what is sent, and I allow each one." |
| 0:45 | Live Investigation, evidence cards | "The answer must pass a strict schema before it counts. Facts and findings are labelled and cite records. A bad answer is quarantined and listed as missing." |
| 1:05 | Run local investigation on another tab or a saved quarantine view | "Without any AI the site still works and says what it does not know." |
| 1:18 | Request approval, Approve, confirm | "The system recommends; I decide. The agent has no tool for this. The rollback is simulated." |
| 1:35 | Audit Log, then Command Center | "Every contact and decision is logged. Four sites, one investigation, a person in charge." |

Record the partner step live. If it is quarantined, either show that honestly or record again. Do not splice a result from another run.

## Licence for our own code (your decision, still open)

Recommendation: **Apache-2.0** for the whole repository. It matches the runtime we build on, includes a patent grant and lets others reuse the evidence contract, which helps the Potential Impact criterion. Keep `runtime/LICENSE.txt` and the NOTICE files either way.
