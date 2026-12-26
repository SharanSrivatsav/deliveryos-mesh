// @ts-check
// Builds the request envelope for one peer (AC-devops-site-5.1, 5.2). Ids and the timestamp are
// minted here, by code, never by a model. The request holds identifiers and a summary only: no key,
// no name, no email or phone (SEC-15, SEC-16). The text is checked by the shared validator.
import { Clock } from "../../shared/clock.js";
import { Ids } from "../../shared/ids.js";
import { validateRequest } from "../../shared/contract/validator.js";

const PRIORITY = { sev1: "critical", sev2: "high", sev3: "normal", sev4: "low" };
const SHORT = { "deliveryos-testing": "Testing", "deliveryos-repo": "Repo", "deliveryos-tasks": "Tasks" };

/** @param {string} capability @returns {string} */
export function peerOfCapability(capability) {
  return { testing: "deliveryos-testing", repo: "deliveryos-repo", tasks: "deliveryos-tasks" }[String(capability).split(".")[0]] || "";
}

/**
 * @param {{incident: any, run: any, capability: string, correlationId: string, nowIso?: string, handoff?: {files?: string[], pullRequestIds?: string[]}}} a
 * @returns {{ok: true, requestId: string, request: Record<string, any>, text: string} | {ok: false, reason: string, field?: string}}
 */
export function composeRequest({ incident, run, capability, correlationId, nowIso, handoff }) {
  const siteId = peerOfCapability(capability);
  if (!siteId) return { ok: false, reason: `"${String(capability).slice(0, 60)}" is not a capability of a DeliveryOS peer.`, field: "capability" };
  /** @type {Record<string, any>} */
  const input = { projectId: incident.projectId };
  if (incident.deploymentId) input.deploymentId = incident.deploymentId;
  if (incident.pipelineRunId) input.pipelineRunId = incident.pipelineRunId;
  if (incident.failingStage) input.failingStage = incident.failingStage;
  if (run && run.commitId) input.commitIds = [run.commitId];
  // Validated evidence from an earlier answer in this investigation (js/mesh/handoff.js): identifiers and plain
  // repository paths only. Repo reads the paths from `question`; Tasks reads the pull request ids.
  if (handoff && Array.isArray(handoff.pullRequestIds) && handoff.pullRequestIds.length) input.pullRequestIds = handoff.pullRequestIds.slice(0, 10);
  if (handoff && Array.isArray(handoff.files) && handoff.files.length) input.question = `files: ${handoff.files.slice(0, 10).join(", ")}`.slice(0, 300);
  // The summary names the incident, not the pipeline run: the shared content policy refuses "run" followed within
  // 25 characters by "deployment" (decision DV-D7), which a run id such as RUN-ATL-0221 plus the stage name would trigger.
  const where = `incident ${incident.id}`;
  const stage = incident.failingStage ? `, failing stage ${incident.failingStage}` : "";
  const summary = `${SHORT[/** @type {keyof typeof SHORT} */ (siteId)]}: evidence for ${where}${stage}. Simulated data.`.slice(0, 140);
  const requestId = Ids.mint("req");
  const request = {
    summary, contractVersion: "1.0.0", messageType: "request", requestId, correlationId, incidentId: incident.id,
    sender: { siteId: "deliveryos-devops", agent: "incident_commander" }, capability, taskType: "investigate", input,
    context: { severity: incident.severity, environment: incident.environment },
    timestamp: nowIso || Clock.iso(), priority: PRIORITY[/** @type {keyof typeof PRIORITY} */ (incident.severity)] || "normal", simulated: true,
    truncation: { truncated: false, fields: [] },
  };
  const text = JSON.stringify(request);
  const checked = validateRequest(text);
  if (!checked.ok) return { ok: false, reason: `The request would be refused by the contract (${checked.code}): ${checked.reason}`, field: checked.path };
  return { ok: true, requestId, request: checked.value, text };
}
