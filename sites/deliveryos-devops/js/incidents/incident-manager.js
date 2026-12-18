// @ts-check
// The incident state machine (docs/data-model.md section 3). Pure functions: they return a
// new record or a refusal and change nothing. The page writes the audit event.

export const STATUSES = Object.freeze(["open", "acknowledged", "investigating", "awaiting_decision", "escalated", "resolved"]);

/** @type {Readonly<Record<string, readonly string[]>>} */
export const TRANSITIONS = Object.freeze({
  open: ["acknowledged", "investigating"],
  acknowledged: ["investigating"],
  investigating: ["awaiting_decision"],
  awaiting_decision: ["investigating", "escalated", "resolved"],
  escalated: ["investigating", "resolved"],
  resolved: [],
});

/** The audit kind each transition writes, where the visitor chose it. */
export const AUDIT_KIND = Object.freeze({ acknowledged: "acknowledge", escalated: "escalate", resolved: "resolve" });

/**
 * @param {Record<string, any>} incident
 * @param {string} to
 * @param {string} nowIso
 * @returns {{ok: true, incident: Record<string, any>} | {ok: false, reason: string, field?: string}}
 */
export function transition(incident, to, nowIso) {
  if (!STATUSES.includes(to)) return { ok: false, reason: `"${String(to).slice(0, 40)}" is not an incident status.`, field: "status" };
  const allowed = TRANSITIONS[incident.status] || [];
  if (!allowed.includes(to)) {
    return { ok: false, reason: `An incident that is ${incident.status} cannot become ${to}. Allowed next states: ${allowed.join(", ") || "none"}.`, field: "status" };
  }
  const next = { ...incident, status: to };
  if (to === "resolved") next.resolvedAt = nowIso;
  return { ok: true, incident: next };
}

/**
 * @param {Record<string, any>} incident
 * @param {string} memberId
 * @param {{id: string}[]} roster
 */
export function assign(incident, memberId, roster) {
  if (!roster.some((m) => m.id === memberId)) return { ok: /** @type {const} */ (false), reason: `No team member ${String(memberId).slice(0, 20)} is on the roster.`, field: "memberId" };
  if (incident.status === "resolved") return { ok: /** @type {const} */ (false), reason: "A resolved incident cannot be reassigned." };
  return { ok: /** @type {const} */ (true), incident: { ...incident, ownerMemberId: memberId } };
}

/**
 * Open an incident from a failed pipeline run: records the project, deployment and failing stage.
 * @param {Record<string, any>} run
 * @param {Record<string, any>[]} existing
 * @param {string} nowIso
 */
export function openFromRun(run, existing, nowIso) {
  if (run.status !== "failed") return { ok: /** @type {const} */ (false), reason: `Run ${run.id} did not fail, so there is nothing to open an incident for.`, field: "runId" };
  const dup = existing.find((i) => i.pipelineRunId === run.id && i.status !== "resolved");
  if (dup) return { ok: /** @type {const} */ (false), reason: `Incident ${dup.id} is already open for run ${run.id}.`, field: "runId" };
  const failing = run.stages.find((s) => s.status === "failed");
  const numbers = existing.map((i) => Number(String(i.id).slice(4))).filter(Number.isFinite);
  const id = `INC-${String(Math.max(10, ...numbers) + 1).padStart(4, "0")}`;
  const production = run.environment === "production";
  return {
    ok: /** @type {const} */ (true),
    incident: {
      id, kind: "incident", title: `Pipeline run ${run.id} failed at ${failing ? failing.name : "an unknown stage"}`, projectId: run.projectId,
      deploymentId: run.deploymentId, pipelineRunId: run.id, failingStage: failing ? failing.name : null, severity: production ? "sev3" : "sev4",
      environment: run.environment, status: "open", ownerMemberId: null, openedAt: nowIso, resolvedAt: null, investigationIds: [],
    },
  };
}
