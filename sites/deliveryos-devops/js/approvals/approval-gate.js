// @ts-check
// The approval gate and the simulated rollback (D-6, D-8, SEC-11 to SEC-14).
//
// approveAndRollback is the ONLY code that can mark a deployment rolled back. It requires:
//   a trusted user click, an approval record that exists, is `approved`, is unused and unexpired,
//   is bound to the incident and the recommendation, and to the SHA-256 of the evidence set the
//   person reviewed (recomputed now: a changed evidence set refuses).
// It is registered as an `irreversible` action but is in no agent's tools and not in
// actions.agentTools, so no agent can call it. The outcome is always labelled SIMULATED.
import { Ids } from "../../shared/ids.js";

export const APPROVAL_TTL_MS = 15 * 60 * 1000;

/**
 * @typedef {object} Approval
 * @property {string} id
 * @property {string} incidentId
 * @property {string} recommendationId
 * @property {string} action
 * @property {string} evidenceSnapshotHash
 * @property {"pending" | "approved" | "rejected" | "expired" | "used"} state
 * @property {string} createdAt
 * @property {string} expiresAt
 * @property {string} [decidedAt]
 * @property {string} [usedAt]
 * @property {string} [reason]
 */

/** @param {unknown} v */
export function validApprovals(v) {
  const states = ["pending", "approved", "rejected", "expired", "used"];
  return Array.isArray(v) && v.every((a) => a && typeof a === "object" && typeof a.id === "string" && typeof a.incidentId === "string" && typeof a.evidenceSnapshotHash === "string" && /^[0-9a-f]{64}$/.test(a.evidenceSnapshotHash) && states.includes(a.state) && typeof a.expiresAt === "string");
}

/**
 * @typedef {object} GateDeps
 * @property {() => Approval[]} read
 * @property {(list: Approval[]) => void} write
 * @property {(incidentId: string) => any} getIncident
 * @property {(incidentId: string) => Promise<{recommendations: any[], hash: string, deployment: any}>} context the CURRENT recommendations, evidence hash and deployment
 * @property {(deploymentId: string, info: {toDeploymentId: string, approvalId: string, at: string}) => void} applyRollback
 * @property {(kind: string, fields: {incidentId?: string, subjectId?: string, detail?: string}) => void} audit
 * @property {() => number} nowMs
 */

export class ApprovalGate {
  /** @param {GateDeps} deps */
  constructor(deps) { this.deps = deps; /** @type {Set<string>} */ this.inflight = new Set(); }

  /** @returns {Approval[]} */
  list() { return this.deps.read(); }

  /** @param {string} id */
  get(id) { return this.deps.read().find((a) => a.id === id) || null; }

  /** @param {Approval} next */
  put(next) { this.deps.write(this.deps.read().map((a) => (a.id === next.id ? next : a))); }

  /**
   * Ask for approval of one consequential recommendation. Creates a PENDING record bound to the
   * evidence set as it is now. Nothing runs.
   * @param {{incidentId: string, recommendationKey: string}} a
   */
  async request({ incidentId, recommendationKey }) {
    const incident = this.deps.getIncident(incidentId);
    if (!incident) return { ok: /** @type {const} */ (false), reason: `No incident ${String(incidentId).slice(0, 30)} exists.`, field: "incidentId" };
    const ctx = await this.deps.context(incidentId);
    const rec = ctx.recommendations.find((r) => r.key === recommendationKey);
    if (!rec) return { ok: /** @type {const} */ (false), reason: "That recommendation is not in the current evidence set.", field: "recommendationKey" };
    if (!rec.consequential || rec.action !== "rollback") return { ok: /** @type {const} */ (false), reason: "Only a consequential rollback recommendation can be sent for approval. Other advice is for a person to act on outside this site.", field: "recommendationKey" };
    const now = this.deps.nowMs();
    const open = this.list().find((a) => a.incidentId === incidentId && a.recommendationId === recommendationKey && (a.state === "pending" || a.state === "approved") && Date.parse(a.expiresAt) > now);
    if (open) return { ok: /** @type {const} */ (false), reason: `Approval ${open.id} is already ${open.state} for this recommendation.`, field: "recommendationKey" };
    /** @type {Approval} */
    const approval = { id: Ids.mint("apr"), incidentId, recommendationId: recommendationKey, action: rec.action, evidenceSnapshotHash: ctx.hash, state: "pending", createdAt: new Date(now).toISOString(), expiresAt: new Date(now + APPROVAL_TTL_MS).toISOString() };
    this.deps.write([...this.list(), approval]);
    this.deps.audit("approval_request", { incidentId, subjectId: approval.id, detail: `Approval requested for ${recommendationKey}. Simulated. Expires in 15 minutes.` });
    return { ok: /** @type {const} */ (true), approval };
  }

  /**
   * Record the person's decision on a pending approval. Only a trusted click counts.
   * @param {string} id @param {"approved" | "rejected"} decision @param {{trusted?: boolean}} ctx
   */
  decide(id, decision, ctx) {
    const rec = this.get(id);
    if (!ctx || ctx.trusted !== true) { this.deps.audit("untrusted_attempt", { subjectId: String(id).slice(0, 40), detail: `A ${decision} on an approval was refused: it did not come from a user click.` }); return { ok: /** @type {const} */ (false), reason: "Only a click by the person can approve or reject." }; }
    if (!rec) return { ok: /** @type {const} */ (false), reason: "No such approval record.", field: "approvalId" };
    if (rec.state !== "pending") return { ok: /** @type {const} */ (false), reason: `Approval ${rec.id} is ${rec.state}, not pending.`, field: "approvalId" };
    const now = this.deps.nowMs();
    if (Date.parse(rec.expiresAt) <= now) { this.put({ ...rec, state: "expired" }); return { ok: /** @type {const} */ (false), reason: "The approval expired before the decision. Request it again." }; }
    const next = { ...rec, state: decision, decidedAt: new Date(now).toISOString() };
    this.put(next);
    this.deps.audit(decision === "approved" ? "approve" : "reject", { incidentId: rec.incidentId, subjectId: rec.id, detail: `${decision} by the person. Simulated rollback of ${rec.recommendationId}.` });
    return { ok: /** @type {const} */ (true), approval: next };
  }

  /**
   * The only path to a simulated rollback. Every check refuses with a reason and changes nothing.
   * @param {string} approvalId @param {{trusted?: boolean}} ctx
   */
  async approveAndRollback(approvalId, ctx) {
    const refuse = (/** @type {string} */ reason, /** @type {string} */ field = "approvalId", /** @type {any} */ rec = null) => {
      this.deps.audit("decision_blocked", { incidentId: rec ? rec.incidentId : undefined, subjectId: String(approvalId).slice(0, 40), detail: reason });
      return { ok: /** @type {const} */ (false), reason, field };
    };
    if (!ctx || ctx.trusted !== true) {
      this.deps.audit("untrusted_attempt", { subjectId: String(approvalId).slice(0, 40), detail: "The rollback was refused: the call did not come from a user click." });
      return { ok: /** @type {const} */ (false), reason: "The rollback runs only from a click by the person, never from a script or an agent.", field: "approvalId" };
    }
    if (this.inflight.has(approvalId)) return refuse("This approval is already being used.");
    this.inflight.add(approvalId);
    try {
      const rec = this.get(approvalId);
      if (!rec) return refuse("No such approval record.");
      if (rec.state === "used") return refuse("This approval was already used. Request a new one.", "approvalId", rec);
      if (rec.state !== "approved") return refuse(`This approval is ${rec.state}. Only an approved record can run.`, "approvalId", rec);
      if (Date.parse(rec.expiresAt) <= this.deps.nowMs()) { this.put({ ...rec, state: "expired" }); return refuse("This approval expired. Request a new one.", "approvalId", rec); }
      const incident = this.deps.getIncident(rec.incidentId);
      if (!incident || incident.id !== rec.incidentId) return refuse("The incident this approval is bound to no longer exists.", "approvalId", rec);
      const ctxNow = await this.deps.context(rec.incidentId);
      const recommendation = ctxNow.recommendations.find((r) => r.key === rec.recommendationId);
      if (!recommendation || recommendation.action !== "rollback") return refuse("The recommendation this approval is bound to is no longer in the evidence set.", "approvalId", rec);
      if (ctxNow.hash !== rec.evidenceSnapshotHash) return refuse("The evidence changed after it was reviewed. Review it again and request a new approval.", "approvalId", rec);
      const dep = ctxNow.deployment;
      if (!dep || dep.status !== "failed" || !dep.previousDeploymentId || dep.rollback) return refuse("There is no failed deployment with a rollback target that is still waiting.", "approvalId", rec);
      const at = new Date(this.deps.nowMs()).toISOString();
      this.put({ ...rec, state: "used", usedAt: at });
      this.deps.applyRollback(dep.id, { toDeploymentId: dep.previousDeploymentId, approvalId: rec.id, at });
      this.deps.audit("execute_simulated", { incidentId: rec.incidentId, subjectId: dep.id, detail: `SIMULATED rollback of ${dep.id} to ${dep.previousDeploymentId}. Nothing real changed.` });
      return { ok: /** @type {const} */ (true), simulated: /** @type {const} */ (true), deploymentId: dep.id, toDeploymentId: dep.previousDeploymentId, label: "SIMULATED" };
    } finally {
      this.inflight.delete(approvalId);
    }
  }
}
