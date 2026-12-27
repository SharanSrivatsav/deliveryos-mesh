// Shared helpers for the DevOps tests. Not a test file. The peer in the integration tests is the REAL
// Testing site code, imported read-only, so a passing test means the two sites agree on the contract.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createPage } from "../js/page.js";
import { MemoryStorage } from "../js/lib/store.js";
import { answerRequest } from "../../deliveryos-testing/js/evidence.js";
import { SEED as TESTING_SEED } from "../../deliveryos-testing/data/seed.js";

export const SITE = join(dirname(fileURLToPath(import.meta.url)), "..");
export const ROOT = join(SITE, "..", "..");
export const TESTING_MANIFEST = readFileSync(join(SITE, "..", "deliveryos-testing", "agent-manifest.json"), "utf8");

/** A fetch that serves the real Testing manifest and fails for the other peers, as they are not deployed. */
export function fakeFetch(opts = {}) {
  return async (url) => {
    if (opts.allDown) throw new Error("network down");
    if (url === "https://deliveryos-testing.pages.dev/agent-manifest.json") return { ok: true, status: 200, text: async () => TESTING_MANIFEST };
    return { ok: false, status: 404, text: async () => "" };
  };
}

/** Timers the test fires by hand. */
export function fakeTimers() {
  const queue = [];
  return { queue, set: (fn, ms) => { const h = { fn, ms }; queue.push(h); return h; }, clear: (h) => { const i = queue.indexOf(h); if (i >= 0) queue.splice(i, 1); }, fireAll() { for (const h of queue.splice(0)) h.fn(); } };
}

export function makePage(opts = {}) {
  const timers = fakeTimers();
  const storage = opts.storage || new MemoryStorage();
  const page = createPage({ storage, fetchFn: fakeFetch(opts), timers });
  return { page, timers, storage };
}

/** Ask the real Testing site's code, as its agent would, and return the text it replies with. */
export function testingAnswer(requestText) {
  const r = answerRequest(TESTING_SEED, requestText);
  if (!r.ok) throw new Error(`Testing refused: ${r.reason}`);
  return r.text;
}

/** Run the happy path up to a recorded, accepted Testing answer. */
export async function investigateWithTesting(page, incidentId = "INC-0007") {
  await page.refreshPeers();
  const plan = page.recordInvestigationPlan({ incidentId, entries: [
    { peerSiteId: "deliveryos-testing", decision: "consult", capability: "testing.analyze_failures", reason: "post-deploy tests may explain the failure" },
    { peerSiteId: "deliveryos-repo", decision: "skip", reason: "this site is not reachable yet" },
    { peerSiteId: "deliveryos-tasks", decision: "skip", reason: "this site is not reachable yet" },
  ] });
  if (!plan.ok) throw new Error(plan.reason);
  const composed = page.composePeerRequest({ incidentId, peerSiteId: "deliveryos-testing", capability: "testing.analyze_failures" });
  if (!composed.ok) throw new Error(composed.reason);
  const recorded = record(page, composed.requestId, testingAnswer(composed.request));
  return { plan, composed, recorded };
}

/** Record an answer as the real flow does: the model passes a short reply and the peer's own code delivers the evidence privately. */
export function record(page, requestId, text) {
  return page.recordPeerResponse({ requestId, answerText: "Evidence sent to the calling site." }, { slyData: { evidence_testing: text } });
}

export const REC_ROLLBACK = "deliveryos-devops/rec_d01";
