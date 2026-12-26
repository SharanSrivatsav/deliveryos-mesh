// copied from shared/contract/validator.js sha256:403fa583a0901d522c7fecc23869a3717d14d7a5c292741a052332356306a051 by tools/sync-shared.mjs. Do not edit; edit the source.
// @ts-check
// The shared contract validator (SEC-04). Order and codes follow specs/evidence-contract.md
// sections 5 to 7: S-1 to S-11. A failure never returns part of the message.
import { SCHEMA } from "./schema.js";
import { Evaluator } from "./keywords.js";
import { checkContent } from "./content-policy.js";
import { byteLength, parseStrict } from "../safe-json.js";

export const MAX_REQUEST_BYTES = 2048;
export const MAX_RESPONSE_BYTES = 16384;

/** Site id for each capability prefix. */
const PREFIX_SITE = { testing: "deliveryos-testing", repo: "deliveryos-repo", tasks: "deliveryos-tasks" };

let evaluator = null;
/** @returns {Evaluator} */
function engine() {
  evaluator = evaluator || new Evaluator(SCHEMA);
  return evaluator;
}

/** @param {string} code @param {string} reason @param {string} [path] */
function fail(code, reason, path = "/") {
  return /** @type {const} */ ({ ok: false, code, reason, path });
}

/**
 * Validate the text of a request.
 * @param {string} rawText
 * @returns {import("../errors.js").Checked}
 */
export function validateRequest(rawText) {
  if (byteLength(rawText) > MAX_REQUEST_BYTES) return fail("schema_invalid", `request is larger than ${MAX_REQUEST_BYTES} bytes`);
  const parsed = parseStrict(rawText);
  if (!parsed.ok) return fail("schema_invalid", parsed.reason);
  if (parsed.value.messageType !== "request") return fail("schema_invalid", "messageType is not request", "/messageType");
  const failure = engine().check(SCHEMA, parsed.value);
  if (failure) return fail("input_invalid", `${failure.path}: ${failure.message} (${failure.keyword})`, failure.path);
  const hits = checkContent(parsed.value);
  if (hits.length) return fail("injection_suspected", `content policy: ${hits[0].signal}`, hits[0].path);
  return { ok: true, value: parsed.value };
}

/**
 * What the caller knows about the call, so the response can be checked against it.
 * @typedef {object} CallContext
 * @property {{requestId: string, correlationId: string, incidentId: string, capability: string, timestamp: string}} request
 * @property {string} expectedSiteId the site mapped from the origin that was contacted
 * @property {number} [nowMs] the caller's clock
 * @property {number} [measuredWaitMs] how long the caller actually waited
 * @property {string[]} [publishedCapabilities] what the peer publishes (open item O-1)
 */

/**
 * Validate the text of a response.
 * @param {string} rawText
 * @param {CallContext} ctx
 * @returns {import("../errors.js").Checked}
 */
export function validateResponse(rawText, ctx) {
  if (byteLength(rawText) > MAX_RESPONSE_BYTES) return fail("schema_invalid", `response is larger than ${MAX_RESPONSE_BYTES} bytes`);
  const parsed = parseStrict(rawText);
  if (!parsed.ok) return fail("schema_invalid", parsed.reason);
  const r = parsed.value;
  if (r.messageType !== "response") return fail("schema_invalid", "messageType is not response", "/messageType");
  const failure = engine().check(SCHEMA, r);
  if (failure) return fail("schema_invalid", `${failure.path}: ${failure.message} (${failure.keyword})`, failure.path);
  const rule = checkRules(r, ctx);
  if (rule) return rule;
  const hits = checkContent(r);
  if (hits.length) return fail("injection_suspected", `content policy: ${hits[0].signal} (${hits[0].family})`, hits[0].path);
  return { ok: true, value: r };
}

/** Rules S-5 to S-10. @param {Record<string, any>} r @param {CallContext} ctx */
function checkRules(r, ctx) {
  for (const id of ["requestId", "correlationId", "incidentId"]) {
    if (r[id] !== /** @type {any} */ (ctx.request)[id]) return fail("identity_mismatch", `${id} differs from the request`, `/${id}`);
  }
  if (r.responder.siteId !== ctx.expectedSiteId) return fail("identity_mismatch", "responder.siteId is not the site that was contacted", "/responder/siteId");
  const prefix = ctx.request.capability.split(".")[0];
  if (/** @type {any} */ (PREFIX_SITE)[prefix] !== r.responder.siteId) return fail("identity_mismatch", "the capability prefix does not belong to the responder", "/responder/siteId");
  if (ctx.publishedCapabilities && !ctx.publishedCapabilities.includes(ctx.request.capability)) {
    return fail("unsupported_capability", "the peer does not publish the requested capability", "/");
  }
  const ids = new Set();
  for (const f of r.findings) {
    if (ids.has(f.id)) return fail("schema_invalid", `finding id ${f.id} is not unique`, "/findings");
    ids.add(f.id);
  }
  for (const rec of r.recommendations) {
    for (const id of rec.basedOnFindingIds) {
      if (!ids.has(id)) return fail("schema_invalid", `recommendation ${rec.id} cites unknown finding ${id}`, "/recommendations");
    }
  }
  const sent = Date.parse(ctx.request.timestamp);
  const got = Date.parse(r.timestamp);
  const now = ctx.nowMs === undefined ? Date.now() : ctx.nowMs;
  if (got < sent) return fail("schema_invalid", "response timestamp is before the request timestamp", "/timestamp");
  if (got > now + 5 * 60 * 1000) return fail("schema_invalid", "response timestamp is more than 5 minutes ahead of the caller clock", "/timestamp");
  if (ctx.measuredWaitMs !== undefined && r.durationMs > ctx.measuredWaitMs + 1000) {
    return fail("schema_invalid", "durationMs is larger than the time the caller waited", "/durationMs");
  }
  for (const entry of r.truncation.fields) {
    const top = entry.path.split("/")[1];
    if (!Object.hasOwn(r, top)) return fail("schema_invalid", `truncation path ${entry.path} names no field`, "/truncation");
  }
  return null;
}
