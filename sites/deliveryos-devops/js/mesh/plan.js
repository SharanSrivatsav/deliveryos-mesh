// @ts-check
// The investigation plan: which peers to consult and why, chosen by published capability, never by a
// hardcoded name in agent instructions (AC-devops-site-4.1). `suggestPlan` is rule-based code that
// the standalone path uses and that tests compare against. `validatePlan` checks a plan an agent
// proposes. Either way the page records the plan before the first call (AC-devops-site-4.2).
import { checkContent } from "../../shared/contract/content-policy.js";
import { PEERS } from "./peer-registry.js";

/** The capability to ask for first, by peer, when the peer publishes it. */
/**
 * @param {string} siteId @param {any} incident @param {any} run
 * @returns {string[]}
 */
function preferred(siteId, incident, run) {
  const milestone = /milestone/i.test(String(incident && incident.title));
  if (siteId === "deliveryos-testing") return ["testing.analyze_failures"];
  if (siteId === "deliveryos-repo") return run ? ["repo.candidate_changes"] : ["repo.pr_risk"];
  if (siteId === "deliveryos-tasks") return !run && milestone ? ["tasks.milestone_risk"] : ["tasks.task_for_change"];
  return [];
}

/** @param {any} entry @param {string} cap */
const publishes = (entry, cap) => Boolean(entry && entry.capabilities.includes(cap));

/**
 * @param {{incident: any, run: any, registry: import("./peer-registry.js").RegistryEntry[]}} a
 * @returns {{peerSiteId: string, capability: string, decision: "consult" | "skip", reason: string}[]}
 */
export function suggestPlan({ incident, run, registry }) {
  return PEERS.map((p) => {
    const entry = registry.find((e) => e.siteId === p.siteId);
    const wanted = preferred(p.siteId, incident, run);
    const cap = wanted.find((c) => publishes(entry, c)) || (entry && entry.capabilities[0]) || "";
    const skip = (/** @type {string} */ reason, unavailable = false) => ({ peerSiteId: p.siteId, capability: cap, decision: /** @type {const} */ ("skip"), reason, unavailable });
    if (!cap) return skip(entry && entry.status === "reachable" ? "this site publishes no capability that applies" : `no capability is known: the site did not answer (${entry && entry.reason ? entry.reason : "not checked"})`, true);
    if (!run) {
      if (p.siteId === "deliveryos-testing") return skip("this case has no pipeline run, so there are no test results to analyse");
      return { peerSiteId: p.siteId, capability: cap, decision: /** @type {const} */ ("consult"), unavailable: false, reason: "this case has no pipeline run, but this site's records show delivery risk on their own" };
    }
    const failing = run.stages.find((/** @type {any} */ s) => s.status === "failed");
    const testsPassed = run.stages.find((/** @type {any} */ s) => s.name === "automated_testing")?.status === "passed";
    if (p.siteId === "deliveryos-testing" && failing && failing.name === "deployment" && testsPassed) return skip("tests passed in the pipeline and the failure is at deployment, so test evidence adds little");
    return { peerSiteId: p.siteId, capability: cap, decision: /** @type {const} */ ("consult"), unavailable: false, reason: failing ? `the run failed at ${failing.name}, which this site's evidence can explain` : "the run did not fail, but this site's records may still matter" };
  });
}

/** @param {unknown} s */
const safeLine = (s) => typeof s === "string" && s.length >= 3 && s.length <= 300 && !/[\u0000-\u001f\u007f<>`]/.test(s);

/**
 * Check a plan an agent proposes. Every consult needs a capability the peer really publishes.
 * @param {unknown} entries
 * @param {import("./peer-registry.js").RegistryEntry[]} registry
 * @returns {{ok: true, plan: any[]} | {ok: false, reason: string, field?: string}}
 */
export function validatePlan(entries, registry) {
  if (!Array.isArray(entries) || entries.length < 1 || entries.length > 3) return { ok: false, reason: "A plan has 1 to 3 entries, one per peer.", field: "entries" };
  const seen = new Set();
  /** @type {any[]} */ const plan = [];
  for (const e of entries) {
    if (!e || typeof e !== "object") return { ok: false, reason: "Each plan entry must be an object.", field: "entries" };
    const peer = PEERS.find((p) => p.siteId === e.peerSiteId);
    if (!peer) return { ok: false, reason: `"${String(e.peerSiteId).slice(0, 40)}" is not a DeliveryOS peer.`, field: "peerSiteId" };
    if (seen.has(peer.siteId)) return { ok: false, reason: `${peer.siteId} appears twice. Each peer is called at most once.`, field: "peerSiteId" };
    seen.add(peer.siteId);
    if (e.decision !== "consult" && e.decision !== "skip") return { ok: false, reason: `decision must be consult or skip for ${peer.siteId}.`, field: "decision" };
    if (!safeLine(e.reason)) return { ok: false, reason: `Give a plain reason of 3 to 300 characters for ${peer.siteId}, without angle brackets or backticks.`, field: "reason" };
    const hits = checkContent(e.reason);
    if (hits.length) return { ok: false, reason: `The reason for ${peer.siteId} was refused by the content policy (signal ${hits[0].signal}). Reword it in plain words, without verbs such as run, approve, execute or mark next to words such as deployment, rollback or resolved.`, field: "reason" };
    let capability = typeof e.capability === "string" ? e.capability : "";
    if (e.decision === "consult") {
      const reg = registry.find((r) => r.siteId === peer.siteId);
      if (reg && reg.status === "not_checked") return { ok: false, reason: `${peer.siteId} has not been checked. Ask the visitor to press Check peers now on the Mesh Network screen, or mark it skip with that reason.`, field: "capability" };
      if (!publishes(reg, capability)) return { ok: false, reason: `${peer.siteId} does not publish "${capability.slice(0, 60)}"${reg && reg.capabilities.length ? `. It publishes: ${reg.capabilities.join(", ")}` : ", or its manifest could not be read. Mark it skip with that reason"}.`, field: "capability" };
    } else capability = capability && /^[a-z]+\.[a-z0-9_]{3,48}$/.test(capability) ? capability : "";
    // Whether a skipped peer was unavailable is decided by code from the registry, not by the agent.
    const reg2 = registry.find((r) => r.siteId === peer.siteId);
    const unavailable = e.decision === "skip" && !(reg2 && reg2.status === "reachable" && reg2.capabilities.length > 0);
    plan.push({ peerSiteId: peer.siteId, capability, decision: e.decision, reason: e.reason, unavailable });
  }
  return { ok: true, plan };
}
