# DeliveryOS Tasks

The Task and Resource Analyst of DeliveryOS Mesh, an entry to the Open Agentic Web Challenge. A static agentic website with simulated tasks, milestones and team workload for three fictional projects, a read-only assistant and an action bridge that DeliveryOS DevOps can call. **All data is simulated. No real tracker is connected.**

- Live: https://deliveryos-tasks.pages.dev (Cloudflare Pages, Direct Upload, decision H-2a)
- Network: `deliveryos_tasks`, front agent `task_analyst`, capabilities `tasks.task_for_change`, `tasks.workload`, `tasks.milestone_risk`.
- Every action is a read. Nothing on this site can change anything. Reads return member ids and roles, not names.
- Workload is counted by code with its formula and inputs: `loadRatio = remaining hours of open tasks due in 14 days / available hours`. It describes planned work, never a person's performance. No performance measure exists in the code.
- Task titles and descriptions are untrusted. They render as plain text. The task that carries a seeded instruction (INJ-2) is flagged on the page and withheld from the assistant and from responses.
- The Tasks analysis is rule-based code. The evidence response travels to DevOps as private data, so no model copies it (XS-D6). It is not "AI analysis".

## Files

`data/seed.js` simulated records. `js/analysis.js` workload and dependency functions. `js/evidence.js` the contract response builder. `js/core.js` the operations. `js/actions-table.js` the read actions. `bridge/bridge-actions.js` the reads shared with DevOps (`callerOrigins`: the DevOps origin only). `deliveryos_tasks.hocon` is the source of `deliveryos_tasks.network.json`, and the other generated files come from the official build.

## Run, check, build

From the repository root:

```
node tools/sync-shared.mjs
node --test "sites/deliveryos-tasks/tests/*.test.mjs"
node tools/run-checks.mjs tasks-site --out <file>
```

From this folder, with the official script (`reference/agentic-web/skills/agentify-website/scripts`):

```
node SKILL_DIR/scripts/build_network.mjs deliveryos_tasks.hocon --manifest agent-manifest.json --check
```

Deploy with the staged folder (committed files only, no tests): `node tools/stage-deploy.mjs --site deliveryos-tasks --out <folder>`, then `wrangler pages deploy` from that folder with `--commit-hash`.

## Attribution

`runtime/` is an unmodified copy of the agentic-web browser runtime (Apache License 2.0, see `runtime/LICENSE.txt` and `NOTICE.txt`), copied from the official skill at commit `3655714`.
