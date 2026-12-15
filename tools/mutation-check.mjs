// Proves that guard tests really guard. For each safeguard, this tool removes it, runs the test that
// is supposed to depend on it, and requires that test to FAIL. It always restores the file.
// Usage: node tools/mutation-check.mjs
// Exit codes: 0 every safeguard is covered (each mutation made a test fail), 1 a mutation survived, 2 error.
// Testing standard: "The test must be shown to fail when the gate is removed" (testing-standards section 5).
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const MUTATIONS = [
  {
    name: "Testing withholds a test name that the content policy flags (INJ-4)",
    file: "sites/deliveryos-testing/js/evidence.js",
    from: "return checkContent(c.testName).length === 0 ? c.testName :",
    to: "return true ? c.testName :",
    tests: ["sites/deliveryos-testing/tests/site.test.mjs"],
    expectFailing: "AC-testing-site-3.3 INJ-4",
  },
  {
    name: "Testing checks its own response before returning it (fail closed)",
    file: "sites/deliveryos-testing/js/evidence.js",
    from: "if (!self.ok) return { ok: false,",
    to: "if (false) return { ok: false,",
    tests: ["sites/deliveryos-testing/tests/site.test.mjs"],
    expectFailing: "fails closed",
  },
  {
    name: "The shared validator applies the content policy (S-11)",
    file: "shared/contract/validator.js",
    from: "if (hits.length) return fail(\"injection_suspected\", `content policy: ${hits[0].signal} (${hits[0].family})`",
    to: "if (false) return fail(\"injection_suspected\", `content policy: ${hits[0].signal} (${hits[0].family})`",
    tests: ["tests/foundation/validator.test.mjs"],
    expectFailing: "S-11",
  },
  {
    name: "The shared validator checks the responder identity (S-6)",
    file: "shared/contract/validator.js",
    from: "if (r.responder.siteId !== ctx.expectedSiteId) return fail(",
    to: "if (false) return fail(",
    tests: ["tests/foundation/validator.test.mjs"],
    expectFailing: "S-6",
  },
  {
    name: "The strict JSON scanner rejects duplicate keys (S-3)",
    file: "shared/safe-json.js",
    from: "if (top.keys.has(key)) {",
    to: "if (false) {",
    tests: ["tests/foundation/validator.test.mjs"],
    expectFailing: "S-3",
  },
];

let survived = 0;
for (const m of MUTATIONS) {
  const path = join(ROOT, m.file);
  const original = readFileSync(path, "utf8");
  if (!original.includes(m.from)) { console.log(`ERROR ${m.name}: the text to mutate was not found in ${m.file}`); process.exit(2); }
  try {
    const base = spawnSync(process.execPath, ["--test", ...m.tests.map((t) => join(ROOT, t))], { encoding: "utf8" });
    writeFileSync(path, original.replace(m.from, m.to));
    const mutated = spawnSync(process.execPath, ["--test", ...m.tests.map((t) => join(ROOT, t))], { encoding: "utf8" });
    const failedNames = [...(mutated.stdout || "").matchAll(/^\s*(?:✖|✗|Ô£û)\s+(.+?) \(/gm)].map((x) => x[1]);
    const caught = mutated.status !== 0 && failedNames.some((n) => n.includes(m.expectFailing));
    console.log(`${base.status === 0 ? "baseline green" : "BASELINE RED"} | ${caught ? "mutation CAUGHT" : "MUTATION SURVIVED"} | ${m.name}${caught ? ` (failing: ${failedNames.filter((n) => n.includes(m.expectFailing)).join("; ")})` : ""}`);
    if (!caught || base.status !== 0) survived += 1;
  } finally {
    writeFileSync(path, original);
  }
}
const verify = spawnSync(process.execPath, ["--test", ...[...new Set(MUTATIONS.flatMap((m) => m.tests))].map((t) => join(ROOT, t))], { encoding: "utf8" });
console.log(`after restoring every file the tests are ${verify.status === 0 ? "green" : "RED"}`);
console.log(survived ? `${survived} safeguard(s) are not covered.` : `all ${MUTATIONS.length} safeguards are covered by a test that fails when the safeguard is removed.`);
process.exit(survived || verify.status !== 0 ? 1 : 0);
