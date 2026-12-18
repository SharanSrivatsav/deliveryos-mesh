// @ts-check
// The recorder: the single entry for a peer's answer (AC-devops-site-5.3, 5.4, 6.2, 6.3).
// The answer text arrives through the assistant, so it is relayed by a model and is not proof
// of the peer's exact words (docs/architecture.md section 7.2). It is treated as untrusted:
// it passes the shared validator before any field is used. A failure means quarantine: the
// answer is excluded from the evidence set, kept clipped and escaped, and replaced by a
// caller-synthesized response with the matching error code (SEC-04).
import { validateResponse } from "../../shared/contract/validator.js";
import { synthesizeResponse, clipRaw } from "../../shared/contract/synthesize.js";

/**
 * @typedef {object} Pending
 * @property {string} requestId
 * @property {string} correlationId
 * @property {Record<string, any>} request
 * @property {string} peerSiteId
 * @property {string} capability
 * @property {number} startedAtMs
 * @property {number} deadlineAtMs
 * @property {"open" | "expired" | "done"} state
 */

/** @param {unknown} s @param {number} n */
const clean = (s, n) => String(s).replace(/[\u0000-\u001f\u007f<>`]/g, " ").slice(0, n);

/**
 * A reply that is not an answer: the runtime's own words for a declined, skipped or failed call.
 * @param {string} text
 * @returns {{code: "consent_declined" | "peer_unreachable" | "policy_denied", message: string} | null}
 */
export function classifyNonAnswer(text) {
  const t = text.trim();
  if (/^The user declined/i.test(t) || /^Skipped/i.test(t)) return { code: "consent_declined", message: "The visitor did not allow the contact, or it was skipped. Nothing was sent." };
  if (/^Error from/i.test(t)) {
    if (/not allowed|denied|policy|allowed_peers|blocked/i.test(t.slice(0, 400))) return { code: "policy_denied", message: "The runtime refused the contact under its peer policy." };
    return { code: "peer_unreachable", message: "The runtime reported an error and no answer came back." };
  }
  return null;
}

/**
 * Record an answer for an open request.
 * @param {{pending: Pending, text: string, nowMs: number, published?: string[]}} a
 * @returns {{ok: true, outcome: "accepted" | "quarantined" | "synthesized" | "late", response?: Record<string, any>, errorCode?: string, rawTextClipped?: string, clipped?: boolean, durationMs: number}
 *   | {ok: false, reason: string, field?: string}}
 */
export function recordResponse({ pending, text, nowMs, published }) {
  if (pending.state === "done") return { ok: false, reason: `Request ${pending.requestId} already has a recorded answer. A second answer is not accepted.`, field: "requestId" };
  const durationMs = Math.max(0, Math.min(120000, nowMs - pending.startedAtMs));
  const body = String(text).trim();
  if (pending.state === "expired") {
    const raw = clipRaw(body);
    return { ok: true, outcome: "late", rawTextClipped: raw.text, clipped: raw.clipped, durationMs };
  }
  const non = classifyNonAnswer(body);
  if (non) {
    return { ok: true, outcome: "synthesized", errorCode: non.code, response: synthesizeResponse(pending.request, pending.peerSiteId, non.code, non.message, { waitedMs: durationMs, retryable: non.code !== "policy_denied" }), durationMs };
  }
  const checked = validateResponse(body, {
    request: { requestId: pending.requestId, correlationId: pending.correlationId, incidentId: pending.request.incidentId, capability: pending.capability, timestamp: pending.request.timestamp },
    expectedSiteId: pending.peerSiteId, nowMs, measuredWaitMs: durationMs, publishedCapabilities: published,
  });
  if (checked.ok) return { ok: true, outcome: "accepted", response: checked.value, durationMs };
  const raw = clipRaw(body);
  const message = `Quarantined: ${clean(checked.reason, 150)}`;
  return {
    ok: true, outcome: "quarantined", errorCode: checked.code, rawTextClipped: raw.text, clipped: raw.clipped, durationMs,
    response: synthesizeResponse(pending.request, pending.peerSiteId, /** @type {any} */ (checked.code), message, { waitedMs: durationMs, retryable: false }),
  };
}

/**
 * The deadline passed with no valid record: write a caller-synthesized timeout (SEC-27). The runtime
 * may still be waiting, and a late answer is stored as `late` and never enters the evidence set.
 * @param {Pending} pending @param {number} nowMs @param {number} seconds
 */
export function expire(pending, nowMs, seconds) {
  const durationMs = Math.max(0, Math.min(120000, nowMs - pending.startedAtMs));
  return synthesizeResponse(pending.request, pending.peerSiteId, "timeout", `No valid answer within ${seconds} seconds. The runtime may still be waiting for the peer.`, { waitedMs: durationMs, retryable: true });
}
