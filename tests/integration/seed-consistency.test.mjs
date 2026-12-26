// @ts-check
// AC-xsi-8.1: the four seeds agree. Every id that one site mentions is defined by the site that owns it.
import assert from "node:assert/strict";
import test from "node:test";
import { SEED as devops } from "../../sites/deliveryos-devops/data/seed.js";
import { SEED as testing } from "../../sites/deliveryos-testing/data/seed.js";
import { SEED as repo } from "../../sites/deliveryos-repo/data/seed.js";
import { SEED as tasks } from "../../sites/deliveryos-tasks/data/seed.js";

const SEEDS = { devops, testing, repo, tasks };
const ID = /^(PRJ|RUN|DEP|TR|PR|TSK|MBR|INC|MS)-[A-Z0-9.-]+$/;

/** Walk a value, reporting every string with the key that holds it. */
function walk(value, key, visit) {
  if (typeof value === "string") visit(key, value);
  else if (Array.isArray(value)) value.forEach((v) => walk(v, key, visit));
  else if (value && typeof value === "object") for (const [k, v] of Object.entries(value)) walk(v, k, visit);
}

const defined = new Set(), commits = new Set(), mentioned = [], commitRefs = [];
for (const [site, seed] of Object.entries(SEEDS)) {
  walk(seed, "", (key, v) => {
    if (key === "id") defined.add(v);
    if (site === "repo" && (key === "id" || key === "sha")) commits.add(v);
    if (ID.test(v)) mentioned.push({ site, key, v });
    if (/^commit(Id|Ids)?$|Commit(Id|Ids)$/.test(key) && /^[0-9a-f]{7}$/.test(v)) commitRefs.push({ site, key, v });
  });
}

test("AC-xsi-8.1 every id mentioned in any seed is defined in a seed", () => {
  const dangling = mentioned.filter((m) => !defined.has(m.v)).map((m) => `${m.site} ${m.key} ${m.v}`);
  assert.deepEqual([...new Set(dangling)], []);
  assert.ok(mentioned.length > 100, "the walk found the references");
});

test("AC-xsi-8.1 every commit that DevOps, Testing or Tasks mentions exists in Repo", () => {
  const dangling = commitRefs.filter((m) => m.site !== "repo" && !commits.has(m.v)).map((m) => `${m.site} ${m.key} ${m.v}`);
  assert.deepEqual([...new Set(dangling)], []);
  assert.ok(commitRefs.length > 0);
});
