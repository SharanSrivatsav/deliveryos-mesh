# Phase 0 command output logs

Output of commands run during Phase 0 research on 2026-12-14. They are saved here as evidence for `docs/research-report.md` and `docs/compliance-matrix.md`. They are **logs of command output only**. They are not copies of third-party files. See "Not saved" below.

**Capture conditions**

- Official repo clone: `reference/agentic-web` at HEAD `be495ff` (2026-12-13). The spec was read at commit `fd872b9`.
- Machine: Windows, Node v24.18.0, Windows PowerShell 5.1.
- Time: the times below are the file-system times of the original captures, in the machine's local time (UTC+05:30).
- Encoding: the originals written by PowerShell redirection were UTF-16 with a byte-order mark. They were converted to UTF-8 without a mark so Git can diff them. The text is unchanged. The SHA-256 prefix below is of the **original** file, not the saved one.
- The logs were not given the header that `.kiro/steering/testing-standards.md` now requires (tested commit, hashes). The commit above and the commands below are recorded here instead. Later evidence uses the full header, for example `docs/validation/2026-12-14-evidence-contract-jsonschema.txt`.

## Files

Commands are run from the repository root unless stated. `$R` stands for `reference/agentic-web`.

| File | Captured | Original SHA-256 (first 16) | Command | What it shows |
| --- | --- | --- | --- | --- |
| `spec_history.txt` | 23:40 | `d1719857935d5aaa` | `git -C $R log --format='%h %ad %s' --date=short -- docs/worldwide_agentic_web_mvp_spec.md` | The spec file has three commits: `a793734` (2026-11-09), `fd872b9` (2026-11-10), `a0ceda3` (2026-11-18). |
| `spec_diff_fd_a0.txt` | 23:40 | `3165194e980919f8` | `git -C $R diff fd872b9 a0ceda3 -- docs/worldwide_agentic_web_mvp_spec.md` | The whole difference between Profile 0.2 and 0.3: the version line, two repointed links, two typo fixes. Supports the claim that 0.3 is editorial only. **Kept deliberately.** It excerpts the Apache-2.0 official spec. See "Third-party excerpt notice" below. |
| `spec_diff_a0_head_stat.txt` | 23:40 | `e3b0c44298fc1c14` | `git -C $R diff a0ceda3 HEAD --stat -- docs/worldwide_agentic_web_mvp_spec.md` | **Empty, on purpose.** An empty `--stat` means the spec file did not change between `a0ceda3` and `be495ff`. |
| `log_after_fd.txt` | 23:40 | `4aa28a96ed3d906c` | `git -C $R log fd872b9..HEAD --stat --format='=== %h %ad %s' --date=short -- skills tests examples` | Every commit after the spec commit that touched the skill, tests or examples, with the files each changed. |
| `after_fd_summary.txt` | 23:41 | `21a3409c1e9958ae` | Several commands in one run: `git -C $R rev-list --count fd872b9..HEAD`; `git -C $R log fd872b9..HEAD --no-merges ... -- skills tests examples`; `git -C $R diff --stat=200 fd872b9 HEAD -- skills`; `git -C $R diff --dirstat=files,0 fd872b9 HEAD -- tests examples docs`; `git -C $R cat-file -e fd872b9:skills/agentify-website/scripts/check_partner.mjs`; `git -C $R ls-tree -r --name-only fd872b9 -- skills` | 449 commits after `fd872b9`. The `skills/` tree has **no files at `fd872b9`**, so the skill, runtime and scripts all post-date the spec. |
| `build_check.txt` | 23:42 | `f6ce089004f2da39` | In `$R`: `node skills/agentify-website/scripts/build_network.mjs examples/harbor_tours_agentified/marrow_point_harbor_tours.hocon --manifest examples/harbor_tours_agentified/agent-manifest.json --check`, then the same for `examples/guesthouse_agentified/tidewhistle_guesthouse.hocon`, then `git status --short` in `$R` | Both official examples pass the official build check (exit 0, "these files are up to date"), and the clone had no changes afterwards. |
| `check_partner.txt` | 23:44 | `d606e7b3e04b3e1a` | With `serve_site.mjs` serving `examples/guesthouse_agentified` on port 8080 (`--open-as 127.0.0.1`) and `examples/harbor_tours_agentified` on 8081 (`--open-as localhost`): `check_partner.mjs http://127.0.0.1:8080/tidewhistle_guesthouse --origin http://localhost:8081`; `check_partner.mjs http://localhost:8081/marrow_point_harbor_tours`; `check_partner.mjs http://localhost:8081/no_such_network` | Cross-origin partner checks pass (exit 0) in both forms, and an unknown network name fails closed (exit 1). The servers were stopped afterwards. |

## What these logs establish

- The official toolchain runs on this machine and passes on the official examples. This is a row about the **tooling**. It says nothing about our sites, which do not exist yet.
- Spec Profile 0.3 differs from 0.2 only in the lines shown in `spec_diff_fd_a0.txt`.
- The skill, runtime and examples are later than the spec commit, so they are read from the latest checkout while the spec is read at `fd872b9`.

## Third-party excerpt notice

`spec_diff_fd_a0.txt` is a unified diff of the open agentic web specification, `docs/worldwide_agentic_web_mvp_spec.md`. The specification text in it is **not ours**. It is kept as evidence of what changed between Profile 0.2 and Profile 0.3 and for nothing else.

| Item | Value |
| --- | --- |
| Source repository | `https://github.com/cognizant-ai-labs/agentic-web`, the repository the official rules name (section 4). The logs were produced from a **local clone** (`D:\agentic-web-official`, cloned into `reference/agentic-web`), not by fetching that URL, so the commit hashes below are what identify the content. |
| Commit diffed from | `fd872b9221aeb8ff762b75a5badbf84b23c133cc` (2026-11-10, "Update worldwide_agentic_web_mvp_spec.md") |
| Commit diffed to | `a0ceda34e4f2e653223e13e63282abc9b60eaf7c` (2026-11-18, "#41 Fix broken links and typos in spec") |
| Clone HEAD when captured | `be495ff20bb06af2034dd466513d21cba6d7f4e5` (2026-12-13) |
| Document header | "MVP Profile 0.2 \| 6 November 2026 \| Cognizant AI Lab" (at `fd872b9`) |
| Licence | Apache License 2.0, the repository's `LICENSE` file (the standard text). Its copyright line is the unfilled template `Copyright [yyyy] [name of copyright owner]`, and the repository has no `NOTICE` file. Full text: `http://www.apache.org/licenses/LICENSE-2.0`. |
| Extent | 5 diff hunks, 4,408 bytes, 49 lines. 40 of them carry specification text: 30 unchanged context lines, 5 removed and 5 added. |
| Changes made here | None to the text. Only the encoding differs: the byte-order mark was removed. The file is saved command output, not an edited copy. |

This repository does not yet have a licence file or a `NOTICE` of its own. Apache-2.0 asks anyone who redistributes the Work, or a Derivative Work, to pass on a copy of the licence and keep attribution notices. Before submission, add a `LICENSE` and a `NOTICE` that credit this specification, and the `runtime/` copies, to upstream. That item is tracked in `docs/submission-checklist.md`, section 4 "Legal / eligibility paperwork", item "Open-source license compliance". The other logs in this folder are tool output: file names, commit subjects and script messages. The one exception is `check_partner.txt` (lines 14 and 54), where the script prints the first sentence of the instructions of each official example network. Those two sentences come from the official example sites, under the same licence.

## Not saved, and why

| Item | Reason |
| --- | --- |
| The spec text at `fd872b9` (`spec_fd872b9.md` in the temp folder) | A copy of a third-party file, not command output. Regenerate with `git -C reference/agentic-web show fd872b9:docs/worldwide_agentic_web_mvp_spec.md`. |
| Excerpts of `build_network.mjs`, `check_partner.mjs`, `serve_site.mjs` (`script_flags.txt`) | Excerpts of third-party source code, not command output. |
| `quotes_phase1.txt` and `contract-selfcheck.mjs` | Pass 1 files, not Phase 0. The self-check script is superseded by `tools/validate_contract.py`. |
| Other Phase 0 output: the repository file survey, `node --version`, the clone and server start messages, and the license inspection | Never written to a file. It exists only in the session transcript. It is not evidence in this repository. |
