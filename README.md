# DeliveryOS Mesh

Four independent open agentic websites that investigate a failed software deployment together. An entry to the Cognizant Open Agentic Web Challenge.

When a deployment fails, an engineer opens the pipeline, the test reports, the repository and the task tracker one after another and joins the facts by hand. Here each of those sources is its own website, with its own agent and its own records.

All data is synthetic and labelled simulated. No real CI/CD system, repository or tracker is connected.

## The four sites

| Site | Role |
| --- | --- |
| [DevOps](https://deliveryos-devops.pages.dev) (the submitted site) | Incident commander: pipelines, deployments, incidents, approvals and an audit log |
| [Testing](https://deliveryos-testing.pages.dev) | Failed, recurring and flaky tests |
| [Repo](https://deliveryos-repo.pages.dev) | Commits and pull requests; keeps "correlated" apart from "likely cause" |
| [Tasks](https://deliveryos-tasks.pages.dev) | The linked task, its owner role, blockers and workload, with the calculation |

## Try it without a key

1. Open [DevOps](https://deliveryos-devops.pages.dev), then **Live Investigation**, incident INC-0007.
2. Press **Run local investigation (rule-based, no AI)**. It contacts no partner.
3. Press **Request approval** on the rollback, then **Approve** and confirm. The result is marked SIMULATED.
4. Open **Audit Log**.

## Try it with your own AI key

A Google AI Studio key (free tier) is the default, with `models/gemini-3.5-flash-lite`. No key is included.

1. In the DevOps assistant, open **AI model settings**, paste the key and save.
2. On **Mesh Network**, press **Check peers now**.
3. Send `Investigate incident INC-0007 and tell me the likely cause.`
4. Allow each partner contact card. **Live Investigation** shows which answers passed validation.

A live model runs the steps and can skip one. The page then says which input is missing.

## How it works

- Static sites on four origins. Agents run in the visitor's browser on the official runtime, with its files unmodified. The DevOps page gives each message 180 seconds instead of 90.
- DevOps asks a partner only after the visitor allows that contact. Partners do not call each other.
- Each partner answer must pass a shared evidence contract (`specs/evidence-contract.md`) before it counts. A failing answer is quarantined and the result says what is missing.
- The assistant has no tool that approves or rolls back anything. A person does that, and the rollback is simulated.
- The chat reply is written by the model and can be wrong. Trust the evidence view.

## Repository

| Folder | Contents |
| --- | --- |
| `sites/` | The four websites. Each folder is complete and deploys alone. |
| `shared/` | Source of the code copied into every site (`node tools/sync-shared.mjs`) |
| `tests/`, `tools/` | Tests and checks (Node 22 or newer). Some need the official [agentic-web](https://github.com/cognizant-ai-labs/agentic-web) repository in `reference/agentic-web`. |
| `specs/`, `docs/` | The evidence contract, decisions and saved check results |

## AI-assisted development

This project was built with an AI coding assistant under the entrant's direction. The entrant made the decisions, reviewed the work and owns the result.

## Licence

Apache License, Version 2.0 (`LICENSE`). Each site's `runtime/` folder is third-party software under the same licence; see its `runtime/LICENSE.txt` and the site's `NOTICE.txt`.
