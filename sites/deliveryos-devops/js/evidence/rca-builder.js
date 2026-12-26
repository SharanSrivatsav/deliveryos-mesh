// @ts-check
// The root cause analysis, built by page code from VALIDATED findings only (AC-devops-site-7.1 to
// 7.4). This is rule-based analysis, not AI. Every statement cites finding keys. The label of a
// statement is the weakest label among its citations, so evidence and inference stay apart. A peer
// that gave nothing valid is named in missingInputs with what that limits.
import { allFindings, allRecommendations } from "./evidence-store.js";

const RANK = { VERIFIED_FACT: 0, AGENT_FINDING: 1, ASSUMPTION: 2, PREDICTION: 3 };

/** @param {string[]} labels */
function weakest(labels) {
  return labels.reduce((a, b) => (RANK[/** @type {keyof typeof RANK} */ (b)] > RANK[/** @type {keyof typeof RANK} */ (a)] ? b : a), "VERIFIED_FACT");
}

/**
 * @param {ReturnType<import("./evidence-store.js").buildEvidenceSet>} set
 * @param {any} incident
 * @param {any} deployment
 */
export function buildRca(set, incident, deployment) {
  const findings = allFindings(set);
  const byKey = new Map(findings.map((f) => [f.key, f]));
  const peerSources = set.sources.filter((s) => s.siteId !== "deliveryos-devops" && s.findings.length > 0);
  const likely = findings.filter((f) => f.causalClaim === "likely_cause");
  const agent = findings.filter((f) => f.label === "AGENT_FINDING" && f.siteId !== "deliveryos-devops");
  /** @type {"low" | "medium" | "high"} */
  let confidence = "low";
  if (likely.length && peerSources.length >= 2) confidence = "high";
  else if (likely.length || agent.length) confidence = "medium";
  if (set.missing.length && confidence === "high") confidence = "medium";
  if (!findings.length) confidence = "low";

  /** @type {{kind: string, text: string, label: string, citations: string[]}[]} */
  const statements = [];
  // A causal claim from a peer is shown in front of the statement, so a correlation is never read as a cause.
  const cite = (/** @type {any} */ f) => statements.push({ kind: "evidence", text: f.causalClaim && f.causalClaim !== "none" ? `[${f.causalClaim.replace("_", " ")}] ${f.statement}` : f.statement, label: f.label, citations: [f.key] });
  findings.filter((f) => f.label === "VERIFIED_FACT").slice(0, 10).forEach(cite);
  agent.slice(0, 10).forEach(cite);
  const likelyText = likely.length
    ? { kind: "cause", text: `Likely cause: ${likely[0].statement}`, label: weakest(likely.slice(0, 1).map((f) => f.label)), citations: likely.slice(0, 3).map((f) => f.key) }
    : { kind: "gap", text: "No likely cause is established from the evidence collected so far. A likely cause needs a finding from a peer that links a code change or a task to the failure.", label: "ASSUMPTION", citations: [] };
  statements.push(likelyText);

  const missingInputs = set.missing.map((m) => ({ siteId: m.siteId, state: m.state, reason: m.why, effect: m.effect }));
  for (const m of missingInputs) statements.push({ kind: "gap", text: `${m.siteId} gave no valid answer (${m.state}): ${m.reason}. ${m.effect}`, label: "ASSUMPTION", citations: [] });

  const verifiedCount = findings.filter((f) => f.label === "VERIFIED_FACT").length;
  const summary = `${incident.id}: ${verifiedCount} verified fact(s) and ${agent.length} peer finding(s) from ${set.sources.length} source(s); ${missingInputs.length} input(s) missing. `
    + (likely.length ? "A likely cause is stated." : "No likely cause is established.");

  const rolledBack = Boolean(deployment && deployment.rollback);
  const high = (incident.severity === "sev1" || incident.severity === "sev2") && incident.environment === "production";
  const level = rolledBack ? "medium" : high ? "high" : incident.severity === "sev4" ? "low" : "medium";
  const deliveryRisk = {
    level, label: "PREDICTION",
    basis: `Estimated from ${incident.severity} severity in ${incident.environment}${rolledBack ? " and a simulated rollback already recorded" : ""}. It is a rule, not a measurement.`,
    citations: findings.filter((f) => f.siteId === "deliveryos-devops").map((f) => f.key),
  };
  const businessImpact = {
    label: "ASSUMPTION",
    text: incident.environment === "production" ? `Users of ${incident.projectId} in production may be affected. The size of the impact is not measured in this simulated data.` : `No production users are affected: the environment is ${incident.environment}.`,
    basis: `Read from the incident's environment (${incident.environment}) and severity (${incident.severity}).`,
  };
  const nextSteps = allRecommendations(set).map((r) => ({ key: r.key, siteId: r.siteId, action: r.action, rationale: r.rationale, consequential: r.consequential, priority: r.priority, confidence: r.confidence, basedOn: r.basedOnKeys.filter((/** @type {string} */ k) => byKey.has(k)) }));
  return {
    summary, likelyCause: likely.slice(0, 3).map((f) => f.key), supportingFindingKeys: findings.map((f) => f.key), confidence,
    businessImpact, deliveryRisk, nextSteps, missingInputs, skipped: set.skipped, statements,
    partial: missingInputs.length > 0 || set.sources.length === 1,
  };
}
