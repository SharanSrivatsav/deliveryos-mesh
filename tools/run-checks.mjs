// Runs a named list of checks and saves their raw output with the evidence header required by
// .kiro/steering/testing-standards.md section 1: command, working directory, exit code, tested
// commit and dirty state, Node version, UTC time, and the output unedited.
// Usage: node tools/run-checks.mjs <suite> --out <file>
//   suites: testing-site (every offline check for the Testing site and the shared foundation)
// Exit codes: 0 every check exited 0, 1 a check failed, 2 usage error.
import { spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SKILL = join(ROOT, "reference", "agentic-web", "skills", "agentify-website", "scripts");
const SUITES = {
  "testing-site": [
    { label: "runtime is byte-identical to the upstream git blobs", args: ["tools/check-runtime.mjs", "deliveryos-testing"] },
    { label: "shared/ copies match shared/", args: ["tools/sync-shared.mjs", "--check"] },
    { label: "schema module matches the schema file", args: ["tools/gen-schema-module.mjs", "--check"] },
    { label: "Testing seed matches its generator", args: ["tools/gen-testing-seed.mjs", "--check"] },
    { label: "repository checks (banned APIs, secrets, placeholders, third-party, python, manifest, ts-check)", args: ["tools/repo-checks.mjs"] },
    { label: "official build_network.mjs --check", cwd: "sites/deliveryos-testing", args: [join(SKILL, "build_network.mjs"), "deliveryos_testing.hocon", "--manifest", "agent-manifest.json", "--check"] },
    { label: "unit and component tests (foundation + Testing site)", args: ["--test", "tests/foundation/*.test.mjs", "sites/deliveryos-testing/tests/*.test.mjs"] },
    { label: "mutation check: each safeguard, when removed, makes a test fail", args: ["tools/mutation-check.mjs", "testing"] },
  ],
  "devops-site": [
    { label: "runtime is byte-identical to the upstream git blobs", args: ["tools/check-runtime.mjs", "deliveryos-devops"] },
    { label: "shared/ copies match shared/", args: ["tools/sync-shared.mjs", "--check"] },
    { label: "schema module matches the schema file", args: ["tools/gen-schema-module.mjs", "--check"] },
    { label: "repository checks (banned APIs, secrets, placeholders, third-party, python, manifest, ts-check, stubs)", args: ["tools/repo-checks.mjs"] },
    { label: "official build_network.mjs --check", cwd: "sites/deliveryos-devops", args: [join(SKILL, "build_network.mjs"), "deliveryos_devops.hocon", "--manifest", "agent-manifest.json", "--check"] },
    { label: "unit and component tests (foundation + DevOps site)", args: ["--test", "tests/foundation/*.test.mjs", "sites/deliveryos-devops/tests/*.test.mjs"] },
    { label: "mutation check: each safeguard, when removed, makes a test fail", args: ["tools/mutation-check.mjs", "devops"] },
  ],
  "tasks-site": [
    { label: "runtime is byte-identical to the upstream git blobs", args: ["tools/check-runtime.mjs", "deliveryos-tasks"] },
    { label: "shared/ copies match shared/", args: ["tools/sync-shared.mjs", "--check"] },
    { label: "schema module matches the schema file", args: ["tools/gen-schema-module.mjs", "--check"] },
    { label: "repository checks (banned APIs, secrets, placeholders, third-party, python, manifest, ts-check, stubs)", args: ["tools/repo-checks.mjs"] },
    { label: "official build_network.mjs --check", cwd: "sites/deliveryos-tasks", args: [join(SKILL, "build_network.mjs"), "deliveryos_tasks.hocon", "--manifest", "agent-manifest.json", "--check"] },
    { label: "unit and component tests (foundation + Tasks site, with the DevOps compatibility tests)", args: ["--test", "tests/foundation/*.test.mjs", "sites/deliveryos-tasks/tests/*.test.mjs"] },
    { label: "mutation check: each safeguard, when removed, makes a test fail", args: ["tools/mutation-check.mjs", "tasks"] },
  ],
  "repo-site": [
    { label: "runtime is byte-identical to the upstream git blobs", args: ["tools/check-runtime.mjs", "deliveryos-repo"] },
    { label: "shared/ copies match shared/", args: ["tools/sync-shared.mjs", "--check"] },
    { label: "schema module matches the schema file", args: ["tools/gen-schema-module.mjs", "--check"] },
    { label: "repository checks (banned APIs, secrets, placeholders, third-party, python, manifest, ts-check, stubs)", args: ["tools/repo-checks.mjs"] },
    { label: "official build_network.mjs --check", cwd: "sites/deliveryos-repo", args: [join(SKILL, "build_network.mjs"), "deliveryos_repo.hocon", "--manifest", "agent-manifest.json", "--check"] },
    { label: "unit and component tests (foundation + Repo site + the DevOps compatibility tests)", args: ["--test", "tests/foundation/*.test.mjs", "sites/deliveryos-repo/tests/*.test.mjs"] },
    { label: "mutation check: each safeguard, when removed, makes a test fail", args: ["tools/mutation-check.mjs", "repo"] },
  ],
};

const suite = process.argv[2];
const out = process.argv.includes("--out") ? process.argv[process.argv.indexOf("--out") + 1] : "";
if (!SUITES[/** @type {keyof typeof SUITES} */ (suite)] || !out) {
  console.log("usage: node tools/run-checks.mjs testing-site|devops-site|repo-site|tasks-site --out <file>");
  process.exit(2);
}
const git = (/** @type {string[]} */ a) => spawnSync("git", ["-C", ROOT, ...a], { encoding: "utf8" }).stdout.trim();
const lines = [
  `DeliveryOS check run: ${suite}`,
  `time (UTC): ${new Date().toISOString()}`,
  `tested commit: ${git(["rev-parse", "--short", "HEAD"])} ; working tree dirty: ${git(["status", "--porcelain"]) !== ""}`,
  `node: ${process.version} ; platform: ${process.platform}`,
  `repository root: ${ROOT}`,
  "",
];
let failed = 0;
for (const c of SUITES[/** @type {keyof typeof SUITES} */ (suite)]) {
  const cwd = join(ROOT, c.cwd || ".");
  const r = spawnSync(process.execPath, c.args, { cwd, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) failed += 1;
  lines.push(`##### ${c.label}`, `command: node ${c.args.map((a) => (a.startsWith(ROOT) ? a.slice(ROOT.length + 1) : a)).join(" ")}`, `working directory: ${cwd}`, `exit code: ${r.status}`, "output:", (r.stdout + r.stderr).replace(/\r\n/g, "\n").trimEnd(), "");
}
lines.push(`summary: ${SUITES[/** @type {keyof typeof SUITES} */ (suite)].length - failed} of ${SUITES[/** @type {keyof typeof SUITES} */ (suite)].length} checks exited 0`);
writeFileSync(out, lines.join("\n") + "\n", "utf8");
console.log(lines.at(-1));
process.exit(failed ? 1 : 0);
