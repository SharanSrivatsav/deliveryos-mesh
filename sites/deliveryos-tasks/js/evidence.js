// @ts-check
// Builds ONE contract response (specs/evidence-contract.md v1.0.0) from structured data.
// Decision TK-D2 (as TS-D1 and RP-D1): the response is built by code and the model only relays it. Every
// workload figure is computed by code, shown with its formula and inputs, and cites the workload_calculation
// id (AC-tasks-site-5.2). Advice about people is a recommendation, never a finding (design section 3).
// Nothing here rates a person: there is no performance measure.
import { Clock } from "../shared/clock.js";
import { checkContent } from "../shared/contract/content-policy.js";
import { validateRequest, validateResponse } from "../shared/contract/validator.js";
import { atRiskByAvailability, blocked, bottlenecks, dependencyChain, findMember, findTask, isOpen, leastLoaded, milestoneStatus, tasksForPullRequests, workload } from "./analysis.js";

export const SITE_ID = "deliveryos-tasks";
export const AGENT = "task_analyst";
/** The capabilities this site publishes, as manifest tags. */
export const CAPABILITIES = Object.freeze(["tasks.task_for_change", "tasks.workload", "tasks.milestone_risk"]);

const MAX_FINDINGS = 20;
const MAX_RECOMMENDATIONS = 8;

/** Single quotes, because a model copies this answer as text and tends to break nested double-quote escapes.
 * @param {string} text @param {string} what */
export function safeQuote(text, what) {
  return checkContent(text).length === 0 ? `'${text}'` : `(${what} withheld by the content policy)`;
}

/** @param {string} ymd */
const day = (ymd) => Clock.formatDate(`${ymd}T00:00:00.000Z`);
/** @param {number} n */
const n1 = (n) => String(Math.round(n * 10) / 10);

/** Collects findings, recommendations and limits for one response. */
class Draft {
  constructor() {
    /** @type {any[]} */ this.findings = [];
    /** @type {any[]} */ this.recommendations = [];
    /** @type {any[]} */ this.limitations = [{ code: "simulated_data", statement: "All tasks, people and workloads are simulated." }];
    this.withheld = false;
  }

  /** @param {string} statement @param {string} label @param {string} confidence @param {string} evidenceType @param {{siteId?: string, entityType: string, entityId: string}[]} refs @param {Record<string, any>} [extra] */
  finding(statement, label, confidence, evidenceType, refs, extra = {}) {
    const id = `fnd_k${String(this.findings.length + 1).padStart(2, "0")}`;
    this.findings.push({
      id, statement: statement.slice(0, 400), label, evidenceType: refs.length ? evidenceType : "none",
      evidenceRefs: refs.slice(0, 10).map((r) => ({ siteId: r.siteId || SITE_ID, entityType: r.entityType, entityId: r.entityId })), confidence, ...extra,
    });
    return id;
  }

  /** @param {string} action @param {string} rationale @param {string[]} ids @param {string} priority @param {string} confidence */
  recommend(action, rationale, ids, priority, confidence) {
    const id = `rec_k${String(this.recommendations.length + 1).padStart(2, "0")}`;
    this.recommendations.push({ id, action, rationale: rationale.slice(0, 400), basedOnFindingIds: ids.slice(0, 10), priority, confidence, advisoryOnly: true, consequential: ["rollback", "retry", "escalate", "reassign"].includes(action) });
  }

  /** @param {string} code @param {string} statement */
  limit(code, statement) {
    this.limitations.push({ code, statement: statement.slice(0, 300) });
  }
}

/** @param {Draft} d */
function fit(d) {
  /** @type {{path: string, omittedCount: number}[]} */ const fields = [];
  if (d.findings.length > MAX_FINDINGS) {
    fields.push({ path: "/findings", omittedCount: d.findings.length - MAX_FINDINGS });
    d.findings = d.findings.slice(0, MAX_FINDINGS);
    const kept = new Set(d.findings.map((f) => f.id));
    d.recommendations = d.recommendations.filter((r) => r.basedOnFindingIds.every((/** @type {string} */ i) => kept.has(i)));
  }
  if (d.recommendations.length > MAX_RECOMMENDATIONS) {
    fields.push({ path: "/recommendations", omittedCount: d.recommendations.length - MAX_RECOMMENDATIONS });
    d.recommendations = d.recommendations.slice(0, MAX_RECOMMENDATIONS);
  }
  if (fields.length) d.limit("truncated", "Some findings or recommendations were left out to fit the size limits.");
  return fields;
}

/** @param {Record<string, any>} req */
function base(req) {
  const now = Math.max(Clock.now().getTime(), Date.parse(req.timestamp));
  return {
    contractVersion: "1.0.0", messageType: "response", requestId: req.requestId, correlationId: req.correlationId, incidentId: req.incidentId,
    responder: { siteId: SITE_ID, agent: AGENT }, authoredBy: "peer_agent", durationMs: 0, errors: [], timestamp: new Date(now).toISOString(), simulated: true,
  };
}

/** @param {Record<string, any>} req @param {string} code @param {string} message */
function failed(req, code, message) {
  return {
    ...base(req), status: "failed", findings: [], recommendations: [], limitations: [{ code: "simulated_data", statement: "All tasks, people and workloads are simulated." }],
    errors: [{ code, message: message.slice(0, 240), retryable: false }], truncation: { truncated: false, fields: [] },
  };
}

/** @param {any} t @returns {{siteId?: string, entityType: string, entityId: string}[]} */
const taskRefs = (t) => [{ entityType: "task", entityId: t.id }, ...t.linkedPullRequestIds.slice(0, 2).map((/** @type {string} */ p) => ({ siteId: "deliveryos-repo", entityType: "pull_request", entityId: p }))];

/** A VERIFIED_FACT about one task. @param {Draft} d @param {any} seed @param {any} t */
function taskFact(d, seed, t) {
  const title = safeQuote(t.title, "title");
  if (title.startsWith("(")) d.withheld = true;
  const today = seed.simulatedNow.slice(0, 10);
  const late = isOpen(t) && t.dueDate < today ? ` (overdue since ${t.dueDate})` : "";
  const deps = t.dependsOn.length ? `depends on ${t.dependsOn.map((/** @type {string} */ id) => { const x = findTask(seed, id); return `${id} (${x ? x.status : "unknown"})`; }).join(", ")}` : "has no dependency";
  const who = t.assigneeMemberId ? `assigned to ${t.assigneeMemberId} (${(findMember(seed, t.assigneeMemberId) || {}).role})` : "unassigned";
  const links = t.linkedPullRequestIds.length ? `, linked to ${t.linkedPullRequestIds.join(", ")}` : "";
  return d.finding(`${t.id} ${title} is ${t.status}, ${who}, due ${day(t.dueDate)}${late}, ${deps}${links}.`, "VERIFIED_FACT", "high", "task", taskRefs(t));
}

/** The workload calculation as a fact, and its band as a finding when it is not normal. @param {Draft} d @param {any} wl @returns {string[]} */
function workloadFindings(d, wl) {
  const unavail = wl.unavailableWorkdays.length ? ` minus ${wl.unavailableWorkdays.length} unavailable working day(s) at 8 hours` : "";
  const inputs = wl.inputs.map((/** @type {any} */ i) => `${i.taskId} ${n1(i.remainingHours)}h`).join(", ");
  const refs = [{ entityType: "workload_calculation", entityId: wl.id }, { entityType: "team_member", entityId: wl.memberId }, ...wl.inputs.slice(0, 7).map((/** @type {any} */ i) => ({ entityType: "task", entityId: i.taskId }))];
  const ids = [d.finding(`${wl.memberId} (${wl.role}): load ratio ${wl.loadRatioRounded} = ${n1(wl.remainingHoursInWindow)} remaining hours due by ${wl.window.to} / ${wl.availableHours} available hours (capacity ${wl.capacityHoursPerWeek} h/week x 2${unavail}). Inputs: ${inputs || "none"}.`, "VERIFIED_FACT", "high", "workload_calculation", refs)];
  if (wl.band !== "normal") {
    ids.push(d.finding(`${wl.memberId} is ${wl.band}: ${wl.loadRatioRounded} against ${wl.thresholds}. This describes the amount of planned work, not the person.`, "AGENT_FINDING", "medium", "workload_calculation", refs.slice(0, 2), { causalClaim: "none" }));
  }
  return ids;
}

/** Advice to move work off an overallocated member. Advice about work, never a finding about a person. @param {Draft} d @param {any} seed @param {string} nowIso @param {any} wl @param {string[]} basis */
function reassignAdvice(d, seed, nowIso, wl, basis) {
  if (wl.band !== "overallocated") return;
  const open = wl.inputs.filter((/** @type {any} */ i) => i.overdue)[0] || wl.inputs[0];
  const to = leastLoaded(seed, nowIso, [wl.memberId]);
  d.recommend("reassign", `${wl.memberId} is overallocated (ratio ${wl.loadRatioRounded}).${open ? ` Consider moving ${open.taskId}` : " Consider moving work"}${to ? ` to ${to.memberId} (ratio ${to.loadRatioRounded}, ${to.band})` : ""}. A person decides. This is advice about planned work, not about anyone's performance.`, basis, "normal", "medium");
}

/** @param {Draft} d @param {any} seed @param {string[]} prIds */
function taskForChange(d, seed, req) {
  const nowIso = seed.simulatedNow;
  /** @type {string[]} */ const prIds = req.input.pullRequestIds || [];
  let tasks = prIds.length ? tasksForPullRequests(seed, prIds) : [];
  if (!tasks.length && !prIds.length && req.input.projectId) {
    tasks = seed.tasks.filter((/** @type {any} */ t) => t.projectId === req.input.projectId && isOpen(t) && (t.status === "blocked" || t.dueDate < nowIso.slice(0, 10)));
    if (tasks.length) d.limit("missing_data", `No pull request was named, so the overdue and blocked tasks of ${req.input.projectId} are listed (${tasks.length}). They are not linked to the change.`);
  }
  if (!tasks.length) return false;
  for (const id of prIds) if (!tasks.some((t) => t.linkedPullRequestIds.includes(id))) d.limit("missing_data", `No task is linked to ${id}.`);
  const members = [...new Set(tasks.slice(0, 6).map((t) => t.assigneeMemberId).filter(Boolean))].slice(0, 4);
  const taskIds = tasks.slice(0, 6).map((t) => taskFact(d, seed, t));
  // Only the workloads that bear on delivery risk (overallocated, or away in the window), else the first owner's.
  // A shorter answer is copied more reliably by the models that relay it.
  const loads = members.map((m) => workload(/** @type {string} */ (m), seed, nowIso)).filter(Boolean);
  const atRisk = loads.filter((w) => w.band === "overallocated" || w.unavailableWorkdays.length);
  for (const wl of atRisk.length ? atRisk : loads.slice(0, 1)) {
    const ids = workloadFindings(d, wl);
    reassignAdvice(d, seed, nowIso, wl, ids);
  }
  if (tasks.length > 6) d.limit("truncated", `Only 6 of ${tasks.length} linked tasks are listed.`);
  if (!d.recommendations.length) d.recommend("monitor", "Linked tasks and workloads show no overload. Watch the due dates.", taskIds.slice(0, 1), "low", "low");
  return true;
}

/** @param {Draft} d @param {any} seed @param {Record<string, any>} req */
function workloadResponse(d, seed, req) {
  const nowIso = seed.simulatedNow;
  /** @type {string[]} */ let ids = req.input.memberIds || [];
  if (!ids.length && req.input.projectId) {
    ids = [...new Set(seed.tasks.filter((/** @type {any} */ t) => t.projectId === req.input.projectId && isOpen(t) && t.assigneeMemberId).map((/** @type {any} */ t) => t.assigneeMemberId))];
    if (ids.length) d.limit("missing_data", `No member was named, so the assignees of open tasks in ${req.input.projectId} are listed (${ids.length}).`);
  }
  const members = ids.filter((id) => findMember(seed, id)).slice(0, 4);
  for (const id of ids) if (!findMember(seed, id)) d.limit("missing_data", `Member ${id} is not on record.`);
  if (!members.length) return false;
  for (const id of members) {
    const wl = workload(id, seed, nowIso);
    if (!wl) continue;
    reassignAdvice(d, seed, nowIso, wl, workloadFindings(d, wl));
  }
  if (ids.length > 4) d.limit("truncated", "Only the first 4 members are listed.");
  return true;
}

/** @param {Draft} d @param {any} seed @param {Record<string, any>} req */
function milestoneResponse(d, seed, req) {
  const nowIso = seed.simulatedNow;
  /** @type {string[]} */ let msIds = [];
  const named = (req.input.taskIds || []).map((/** @type {string} */ id) => findTask(seed, id)).filter(Boolean);
  if (named.length) msIds = [...new Set(named.map((t) => t.milestoneId).filter(Boolean))];
  else if (req.input.projectId) msIds = seed.milestones.filter((/** @type {any} */ m) => m.projectId === req.input.projectId).map((/** @type {any} */ m) => m.id);
  msIds = msIds.filter((id) => { const s = milestoneStatus(id, seed, nowIso); return s && s.openCount > 0; }).slice(0, 2);
  if (!msIds.length) return false;
  const today = nowIso.slice(0, 10);
  for (const id of msIds) {
    const s = /** @type {any} */ (milestoneStatus(id, seed, nowIso));
    const name = safeQuote(s.name, "name");
    const fact = d.finding(`Milestone ${id} ${name} is due ${day(s.dueDate)}, in ${s.daysToDue} days: ${s.taskCount} tasks, ${s.openCount} open, ${s.blockedCount} blocked, ${s.overdueCount} overdue. Due within 10 days: ${s.dueWithin10Days.join(", ") || "none"}.`, "VERIFIED_FACT", "high", "aggregate", s.openTaskIds.slice(0, 10).map((/** @type {string} */ t) => ({ entityType: "task", entityId: t })));
    /** @type {string[]} */ const agentIds = [];
    for (const b of blocked(seed).filter((x) => seed.milestones.find((/** @type {any} */ m) => m.id === id).taskIds.includes(x.taskId))) {
      const parts = b.unmet.map((u) => {
        const late = u.dueDate < today ? `overdue since ${u.dueDate}` : `due ${u.dueDate}`;
        const away = atRiskByAvailability(seed, nowIso).find((r) => r.taskId === u.taskId);
        return `${u.taskId} (${u.status}, ${u.assigneeMemberId}, ${late}${away ? `, assignee unavailable ${away.unavailableWorkdays.length} working day(s) ${away.unavailableWorkdays[0]} to ${away.unavailableWorkdays[away.unavailableWorkdays.length - 1]}` : ""})`;
      });
      const chain = dependencyChain(b.taskId, seed);
      agentIds.push(d.finding(`${b.taskId} is blocked by ${parts.join(" and ") || "no open dependency"}. The chain has ${chain.links.length} link(s)${chain.cycle ? " and a cycle" : ""}.`, "AGENT_FINDING", "medium", "task", [{ entityType: "task", entityId: b.taskId }, ...b.unmet.map((u) => ({ entityType: "task", entityId: u.taskId }))].slice(0, 10), { causalClaim: "none" }));
    }
    const bottle = bottlenecks(id, seed, nowIso);
    for (const bn of bottle) {
      const wl = /** @type {any} */ (workload(bn.memberId, seed, nowIso));
      const why = bn.band === "overallocated" ? `the load ratio is ${wl.loadRatioRounded} (overallocated, workload ${wl.id})` : `the assignee is unavailable in the window (workload ${wl.id})`;
      agentIds.push(d.finding(`${bn.memberId} is the bottleneck of ${id}: overdue ${bn.overdueBlockingTaskIds.join(", ")} blocks ${bn.blockedTaskIds.join(", ")}, and ${why}. This is a reading of task records and planned hours, not of a person.`, "AGENT_FINDING", "medium", "workload_calculation", [{ entityType: "workload_calculation", entityId: wl.id }, ...bn.overdueBlockingTaskIds.map((t) => ({ entityType: "task", entityId: t })), { entityType: "team_member", entityId: bn.memberId }].slice(0, 10), { causalClaim: "none" }));
      workloadFindings(d, wl);
    }
    if (s.blockedCount || s.overdueCount) {
      const p = d.finding(`${id} may miss its due date ${s.dueDate}: ${s.overdueCount} overdue and ${s.blockedCount} blocked task(s) among ${s.openCount} open.`, "PREDICTION", "low", "aggregate", s.openTaskIds.slice(0, 6).map((/** @type {string} */ t) => ({ entityType: "task", entityId: t })), { basis: `Counted from task records: overdue ${s.overdueCount}, blocked ${s.blockedCount}, open ${s.openCount}, ${s.daysToDue} days to the due date. It is a rule, not a forecast model.` });
      agentIds.push(p);
    }
    const first = bottle[0];
    if (first) {
      const to = leastLoaded(seed, nowIso, bottle.map((b) => b.memberId));
      const t = first.overdueBlockingTaskIds[0];
      d.recommend("reassign", `Consider moving ${t} from ${first.memberId}${to ? ` to ${to.memberId} (ratio ${to.loadRatioRounded}, ${to.band})` : ""}. A person decides. This is advice about planned work, not about anyone's performance.`, agentIds.slice(0, 3), "high", "medium");
    }
    const away = bottle.find((b) => b.unavailable && b.memberId !== (first && first.memberId)) || bottle.find((b) => b.unavailable);
    const awayTask = away && atRiskByAvailability(seed, nowIso).find((r) => r.assigneeMemberId === away.memberId && away.overdueBlockingTaskIds.includes(r.taskId));
    if (awayTask) d.recommend("escalate", `Escalate the dependency on ${awayTask.taskId}: its assignee is unavailable for ${awayTask.unavailableWorkdays.length} working day(s) in the window and the task is already late. A person decides.`, agentIds.slice(0, 3), "high", "medium");
    if (!d.recommendations.length) d.recommend("monitor", `${id} shows no blocked or overdue work. Watch the due dates.`, [fact], "low", "low");
  }
  return true;
}

/**
 * Answer a request. Returns the response object and its text, or a reason for refusing.
 * @param {any} seed
 * @param {string} requestText the request exactly as received
 * @returns {{ok: true, response: Record<string, any>, text: string} | {ok: false, reason: string}}
 */
export function answerRequest(seed, requestText) {
  const started = typeof performance !== "undefined" ? performance.now() : 0;
  const checked = validateRequest(requestText);
  if (!checked.ok) return { ok: false, reason: `The request was refused (${checked.code}): ${checked.reason}` };
  const req = checked.value;
  const cap = req.capability;
  let response;
  if (!CAPABILITIES.includes(cap)) {
    response = failed(req, "unsupported_capability", `This site does not publish ${cap}.`);
  } else {
    const d = new Draft();
    const handler = { "tasks.task_for_change": taskForChange, "tasks.workload": workloadResponse, "tasks.milestone_risk": milestoneResponse }[/** @type {"tasks.workload"} */ (cap)];
    if (!handler(d, seed, req)) {
      response = failed(req, "data_unavailable", "No task, member or milestone on record matches the request.");
    } else {
      if (d.withheld) d.limit("not_verified", "A task title or name matched the content policy and was withheld. The record itself is unchanged.");
      const fields = fit(d);
      response = {
        ...base(req), status: d.limitations.length > 1 || fields.length ? "partial" : "success",
        findings: d.findings, recommendations: d.recommendations, limitations: d.limitations, errors: [],
        truncation: { truncated: fields.length > 0, fields },
      };
    }
  }
  const elapsed = typeof performance !== "undefined" ? Math.round(performance.now() - started) : 0;
  response.durationMs = Math.max(0, Math.min(120000, elapsed));
  const text = JSON.stringify(response);
  const self = validateResponse(text, {
    request: { requestId: req.requestId, correlationId: req.correlationId, incidentId: req.incidentId, capability: cap, timestamp: req.timestamp },
    expectedSiteId: SITE_ID,
    nowMs: Date.now() + 60000,
  });
  if (!self.ok) return { ok: false, reason: `Internal check failed (${self.code}): ${self.reason}` };
  return { ok: true, response, text };
}
