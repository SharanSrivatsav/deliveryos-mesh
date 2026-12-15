// copied from shared/contract/synthesize.js sha256:cb91010565583af14d228e23c22ae10ffceef0fe793e9264d7e5bec56341d025 by tools/sync-shared.mjs. Do not edit; edit the source.
// @ts-check
// Records DevOps writes itself when a peer gives no usable answer, and clipping of raw text.
import { Clock } from "../clock.js";
import { FRONT_AGENTS } from "../errors.js";

/** The longest raw peer text kept for display. */
export const RAW_CLIP = 2000;

/**
 * Clip untrusted raw text for display and storage. Display must still use textContent.
 * @param {string} text
 * @returns {{text: string, clipped: boolean}}
 */
export function clipRaw(text) {
  const s = String(text);
  return s.length > RAW_CLIP ? { text: s.slice(0, RAW_CLIP), clipped: true } : { text: s, clipped: false };
}

/**
 * Build a caller_synthesized response for a failed call. It has no findings.
 * @param {{requestId: string, correlationId: string, incidentId: string, capability: string}} request
 * @param {string} peerSiteId one of the three peer site ids
 * @param {string} code an errors[].code
 * @param {string} message at most 240 characters, no < > or backtick
 * @param {{waitedMs?: number, retryable?: boolean}} [options]
 * @returns {Record<string, any>}
 */
export function synthesizeResponse(request, peerSiteId, code, message, options = {}) {
  const isTimeout = code === "timeout";
  return {
    contractVersion: "1.0.0",
    messageType: "response",
    requestId: request.requestId,
    correlationId: request.correlationId,
    incidentId: request.incidentId,
    responder: { siteId: peerSiteId, agent: FRONT_AGENTS[/** @type {keyof typeof FRONT_AGENTS} */ (peerSiteId)] },
    authoredBy: "caller_synthesized",
    status: isTimeout ? "timeout" : "failed",
    findings: [],
    recommendations: [],
    limitations: [{ code: "peer_unavailable", statement: `No usable evidence from ${peerSiteId}. ${message}`.slice(0, 300) }],
    durationMs: Math.min(120000, Math.max(0, Math.round(options.waitedMs || 0))),
    errors: [{ code, message: message.slice(0, 240), retryable: options.retryable === true }],
    timestamp: Clock.iso(),
    simulated: true,
    truncation: { truncated: false, fields: [] },
  };
}
