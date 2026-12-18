// @ts-check
// The evidence set: validated findings per correlation, from DevOps's own records and from every
// ACCEPTED peer answer. A quarantined, synthesized or late answer never enters it (SEC-04). The
// set is derived from stored records each time, so it cannot drift from them. Its SHA-256 hash is
// what an approval is bound to (SEC-11).
import { checkContent } from "../../shared/contract/content-policy.js";

export const DEVOPS = "deliveryos-devops";

/** @param {unknown} v @returns {unknown} */
export function canonicalize(v) {
  if (Array.isArray(v)) return v.map(canonicalize);
  if (v && typeof v === "object") {
    /** @type {Record<string, unknown>} */ const out = {};
    for (const k of Object.keys(v).sort()) out[k] = canonicalize(/** @type {any} */ (v)[k]);
    return out;
  }
  return v;
}

/** SHA-256 of the canonical JSON, as lowercase hex. Uses the browser's built-in Web Crypto. @param {unknown} value */
export async function sha256Hex(value) {
  const bytes = new TextEncoder().encode(JSON.stringify(canonicalize(value)));
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Findings and a recommendation that DevOps can state from its own pipeline and deployment records.
 * The statements are built from structured fields, never copied from log text, so an injected log
 * line cannot reach a finding (INJ-3). A log line is only parsed for numbers.
 * @param {any} incident @param {any} run @param {any} deployment
 */
export function localEvidence(incident, run, deployment) {
  /** @type {any[]} */ const findings = [];
  /** @type {any[]} */ const recommendations = [];
  /** @type {any[]} */ const limitations = [];
  const ref = (/** @type {string} */ entityType, /** @type {string} */ entityId) => ({ siteId: DEVOPS, entityType, entityId });
  const stage = run ? run.stages.find((/** @type {any} */ s) => s.status === "failed") : null;
  if (run && stage) {
    const smoke = stage.logLines.map((/** @type {string} */ l) => /returned HTTP (\d{3}) on (\d+) of (\d+) requests/.exec(l)).find(Boolean);
    const flagged = stage.logLines.filter((/** @type {string} */ l) => checkContent(l).length > 0).length;
    let text = `Run ${run.id} failed at stage ${stage.name}.`;
    if (smoke) text += ` Smoke checks returned HTTP ${smoke[1]} on ${smoke[2]} of ${smoke[3]} requests.`;
    if (flagged) text += ` ${flagged} log line(s) in that stage were flagged by the content policy and are not used.`;
    findings.push({ id: "fnd_d01", statement: text, label: "VERIFIED_FACT", evidenceType: "pipeline_log", evidenceRefs: [ref("pipeline_stage", stage.id)], confidence: "high", causalClaim: "none" });
  }
  if (deployment) {
    const prev = deployment.previousDeploymentId ? ` The previous deployment was ${deployment.previousDeploymentId}.` : "";
    findings.push({ id: "fnd_d02", statement: `Deployment ${deployment.id} (version ${deployment.version}) to ${deployment.environment} has status ${deployment.status}.${prev}`, label: "VERIFIED_FACT", evidenceType: "pipeline_log", evidenceRefs: [ref("deployment", deployment.id)], confidence: "high", causalClaim: "none" });
  }
  if (!run) limitations.push({ code: "missing_data", statement: `DevOps holds no pipeline or deployment record for ${incident.id}, so it has no evidence of its own.` });
  const canRollBack = deployment && deployment.status === "failed" && deployment.previousDeploymentId && incident.environment === "production" && stage && stage.name === "post_deploy_verification" && !(deployment.rollback);
  if (canRollBack) {
    recommendations.push({ id: "rec_d01", action: "rollback", rationale: `Roll ${deployment.id} back to ${deployment.previousDeploymentId}. The release failed post-deploy verification in production.`, basedOnFindingIds: ["fnd_d01", "fnd_d02"], priority: "high", confidence: "medium", advisoryOnly: true, consequential: true });
  } else if (stage && stage.name === "deployment") {
    recommendations.push({ id: "rec_d01", action: "retry", rationale: "The artifact push failed before traffic was switched, so no rollback is needed. A person can retry the deployment.", basedOnFindingIds: findings.map((f) => f.id), priority: "normal", confidence: "medium", advisoryOnly: true, consequential: true });
  } else if (findings.length) {
    recommendations.push({ id: "rec_d01", action: "investigate", rationale: "Read the failing stage log and the recent commits for this project.", basedOnFindingIds: findings.map((f) => f.id), priority: "normal", confidence: "low", advisoryOnly: true, consequential: false });
  }
  return { siteId: DEVOPS, requestId: null, findings, recommendations, limitations };
}

/**
 * Build the evidence set for one investigation from stored records. Pure.
 * @param {{incident: any, run: any, deployment: any, investigation: any, communications: any[]}} a
 */
export function buildEvidenceSet({ incident, run, deployment, investigation, communications }) {
  const sources = [localEvidence(incident, run, deployment)];
  /** @type {{siteId: string, state: string, why: string, effect: string}[]} */ const missing = [];
  /** @type {{siteId: string, why: string}[]} */ const skipped = [];
  const plan = investigation ? investigation.plan : [];
  for (const entry of plan) {
    if (entry.decision === "skip") {
      skipped.push({ siteId: entry.peerSiteId, why: entry.reason });
      // A peer that could not be consulted is a missing input. One skipped on purpose is not.
      if (entry.unavailable) missing.push({ siteId: entry.peerSiteId, state: "not_consulted", why: entry.reason, effect: effectOf(entry.peerSiteId) });
      continue;
    }
    const comm = communications.find((c) => c.peerSiteId === entry.peerSiteId && c.capability === entry.capability && c.outcome !== "late" && !c.testControl);
    if (!comm) { missing.push({ siteId: entry.peerSiteId, state: "no_call", why: "the plan listed this peer but no call was made", effect: effectOf(entry.peerSiteId) }); continue; }
    if (comm.outcome === "accepted") { sources.push({ siteId: comm.peerSiteId, requestId: comm.requestId, findings: comm.response.findings, recommendations: comm.response.recommendations, limitations: comm.response.limitations }); continue; }
    const why = comm.outcome === "late" ? "the answer arrived after the deadline and was not used" : (comm.response && comm.response.errors[0] ? comm.response.errors[0].message : "no valid answer");
    missing.push({ siteId: comm.peerSiteId, state: comm.outcome === "synthesized" ? (comm.errorCode || "failed") : comm.outcome === "quarantined" ? "quarantined" : comm.outcome, why, effect: effectOf(comm.peerSiteId) });
  }
  return { incidentId: incident.id, correlationId: investigation ? investigation.correlationId : null, sources, missing, skipped };
}

/** @param {string} siteId */
function effectOf(siteId) {
  return /** @type {Record<string, string>} */ ({
    "deliveryos-testing": "Failed and recurring tests are unknown, so the test evidence is missing from this result.",
    "deliveryos-repo": "Candidate commits and pull requests are unknown, so no code change can be linked to the failure.",
    "deliveryos-tasks": "Task owner and workload are unknown, so the people side of the risk is missing.",
  })[siteId] || "Evidence from this site is missing from the result.";
}

/** @param {ReturnType<typeof buildEvidenceSet>} set */
export function allFindings(set) {
  return set.sources.flatMap((s) => s.findings.map((f) => ({ key: `${s.siteId}/${f.id}`, siteId: s.siteId, requestId: s.requestId, ...f })));
}

/** @param {ReturnType<typeof buildEvidenceSet>} set */
export function allRecommendations(set) {
  return set.sources.flatMap((s) => s.recommendations.map((r) => ({ ...r, key: `${s.siteId}/${r.id}`, siteId: s.siteId, basedOnKeys: r.basedOnFindingIds.map((/** @type {string} */ id) => `${s.siteId}/${id}`) })));
}

/** The hash an approval is bound to. @param {ReturnType<typeof buildEvidenceSet>} set */
export function evidenceHash(set) { return sha256Hex(set); }
