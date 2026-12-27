# DeliveryOS Repo

The Repository Analyst of DeliveryOS Mesh, an entry to the Open Agentic Web Challenge. A static agentic website with simulated commits and pull requests for three fictional projects, a read-only assistant and an action bridge that DeliveryOS DevOps can call. **All data is simulated. No real repository is connected.**

- Live: https://deliveryos-repo.pages.dev (Cloudflare Pages, Direct Upload, decision H-2a)
- Network: `deliveryos_repo`, front agent `repository_analyst`, capabilities `repo.candidate_changes`, `repo.pr_risk`, `repo.changes_for_commits`.
- Every action is a read. Nothing on this site can change anything.
- Commit messages and titles are untrusted. They render as plain text. The commit that carries a seeded instruction (INJ-1) is flagged on the page and withheld from the assistant.
- Timing alone is `correlated`. `likely_cause` needs a file shared with the failing files named in the request (decision RP-D1).
- The Repo analysis is rule-based code. The evidence response travels to DevOps as private data, so no model copies it (XS-D6). It is not "AI analysis".

## Files

`data/seed.js` simulated records. `js/analysis.js` indicator functions. `js/evidence.js` the contract response builder. `js/core.js` the operations. `js/actions-table.js` the read actions. `bridge/bridge-actions.js` the reads shared with DevOps (`callerOrigins`: the DevOps origin only). `deliveryos_repo.hocon` is the source of `deliveryos_repo.network.json`, and the other generated files come from the official build.

## Run, check, build

From the repository root:

```
node tools/sync-shared.mjs
node --test "sites/deliveryos-repo/tests/*.test.mjs"
node tools/run-checks.mjs repo-site --out <file>
```

From this folder, with the official script (`reference/agentic-web/skills/agentify-website/scripts`):

```
node SKILL_DIR/scripts/build_network.mjs deliveryos_repo.hocon --manifest agent-manifest.json --check
```

Deploy with the staged folder (committed files only, no tests): `node tools/stage-deploy.mjs --site deliveryos-repo --out <folder>`, then `wrangler pages deploy` from that folder with `--commit-hash`.

## Attribution

`runtime/` is an unmodified copy of the agentic-web browser runtime (Apache License 2.0, see `runtime/LICENSE.txt` and `NOTICE.txt`), copied from the official skill at commit `3655714`.
