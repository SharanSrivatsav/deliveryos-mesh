// @ts-check
// What a later request may carry from EARLIER validated answers of the same investigation (Phase 5).
// Only an ACCEPTED answer counts (SEC-04), and only identifiers and plain repository paths are taken from it,
// never prose. The result goes into the request as input.pullRequestIds and as "files: a, b" in input.question.
// The star topology holds: peers never call each other. DevOps carries the evidence between them, and the
// visitor sees and consents to each request on the runtime's card.
const PATH = /^(?:src|config|docs|ci|tests)\/[A-Za-z0-9_./-]{1,70}\.[A-Za-z0-9]{1,5}$|^[A-Za-z0-9_.-]{1,60}\.(?:json|yml|yaml)$/;
// A path counts only when it starts a word: not after a slash, a colon or a dot, so a URL or a traversal never yields one.
const PATH_IN_TEXT = /(?<![A-Za-z0-9_./:-])(?:src|config|docs|ci|tests)\/[A-Za-z0-9_./-]{1,70}\.[A-Za-z0-9]{1,5}\b/g;
const ID = /^[A-Za-z0-9][A-Za-z0-9._-]{1,63}$/;

/** @param {string} capability */
const peerOf = (capability) => String(capability).split(".")[0];

/**
 * @param {string} capability the capability about to be requested
 * @param {any[]} communications the stored communications of this investigation
 * @returns {{files: string[], pullRequestIds: string[], from: string[]}}
 */
export function handoffFor(capability, communications) {
  const accepted = communications.filter((c) => c.outcome === "accepted" && c.response && Array.isArray(c.response.findings) && !c.testControl);
  /** @type {string[]} */ const from = [];
  /** @type {string[]} */ let files = [];
  /** @type {string[]} */ let pullRequestIds = [];
  if (peerOf(capability) === "repo") {
    const t = accepted.find((c) => c.peerSiteId === "deliveryos-testing");
    if (t) {
      const found = t.response.findings
        .filter((/** @type {any} */ f) => f.label === "VERIFIED_FACT" && f.evidenceType === "test_result")
        .flatMap((/** @type {any} */ f) => String(f.statement).match(PATH_IN_TEXT) || []);
      files = [...new Set(found)].filter((f) => PATH.test(f) && !f.includes("..") && !f.includes("//")).slice(0, 10);
      if (files.length) from.push(`${t.requestId} (deliveryos-testing)`);
    }
  }
  if (peerOf(capability) === "tasks") {
    const r = accepted.find((c) => c.peerSiteId === "deliveryos-repo");
    if (r) {
      const refs = r.response.findings.flatMap((/** @type {any} */ f) => (f.evidenceRefs || []).filter((/** @type {any} */ e) => e.entityType === "pull_request" && e.siteId === "deliveryos-repo" && ID.test(e.entityId)).map((/** @type {any} */ e) => ({ id: e.entityId, likely: f.causalClaim === "likely_cause" ? 0 : 1 })));
      pullRequestIds = [...new Map(refs.sort((/** @type {any} */ a, /** @type {any} */ b) => a.likely - b.likely).map((/** @type {any} */ x) => [x.id, x.id])).keys()].slice(0, 5);
      if (pullRequestIds.length) from.push(`${r.requestId} (deliveryos-repo)`);
    }
  }
  return { files, pullRequestIds, from };
}
