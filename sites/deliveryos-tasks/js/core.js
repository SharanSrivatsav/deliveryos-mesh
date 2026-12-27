// @ts-check
// The Tasks site's operations over its simulated data. No DOM, no storage, no page state, so the page,
// the assistant's actions and the bridge (a hidden frame with no page) all call the same code.
// Operations refuse bad input by returning {ok: false, reason, field}. Every operation only reads.
// Reads return member ids and roles, never display names (AC-tasks-site-4.5). A task title or description
// reaches a model only after the content policy: a flagged one is withheld.
import { SEED } from "../data/seed.js";
import { checkContent } from "../shared/contract/content-policy.js";
import { atRiskByAvailability, blocked, bottlenecks, dependencyChain, findMember, findTask, milestoneStatus, overdue, tasksForPullRequests, workload } from "./analysis.js";
import { answerRequest, CAPABILITIES } from "./evidence.js";

const WITHHELD = "(text withheld from the assistant: flagged by the content policy)";
/** @param {string} text */
const forModel = (text) => (checkContent(text).length === 0 ? text : WITHHELD);

/** @param {any} t */
function taskSummary(t) {
  return { id: t.id, projectId: t.projectId, milestoneId: t.milestoneId, title: forModel(t.title), status: t.status, priority: t.priority, assigneeMemberId: t.assigneeMemberId, assigneeRole: (findMember(SEED, t.assigneeMemberId) || {}).role || null, sprint: t.sprint, dueDate: t.dueDate, estimateHours: t.estimateHours, remainingHours: t.remainingHours, dependsOn: t.dependsOn, linkedPullRequestIds: t.linkedPullRequestIds };
}

/** All operations. Methods are static, as in the official examples. */
export class TasksCore {
  static SEED = SEED;
  static LABEL = SEED.dataLabel;

  /** @returns {string[]} */ static taskIds() { return SEED.tasks.map((/** @type {any} */ t) => t.id); }
  /** @returns {string[]} */ static memberIds() { return SEED.members.map((/** @type {any} */ m) => m.id); }
  /** @returns {string[]} */ static projectIds() { return SEED.projects.map((/** @type {any} */ p) => p.id); }
  /** @returns {string[]} */ static milestoneIds() { return SEED.milestones.map((/** @type {any} */ m) => m.id); }
  /** @returns {string[]} */ static pullRequestIds() { return [...new Set(SEED.tasks.flatMap((/** @type {any} */ t) => t.linkedPullRequestIds))].sort(); }

  /** What the site holds and how to ask for it. Changes nothing. */
  static overview() {
    return { simulated: true, dataLabel: SEED.dataLabel, simulatedNow: SEED.simulatedNow, projects: SEED.projects, capabilities: CAPABILITIES, taskCount: SEED.tasks.length, memberCount: SEED.members.length, milestoneCount: SEED.milestones.length };
  }

  /** @param {{projectId?: string}} [args] */
  static listTasks(args = {}) {
    if (args.projectId && !TasksCore.projectIds().includes(args.projectId)) return { ok: false, reason: `Unknown project ${args.projectId}.`, field: "projectId" };
    return { ok: true, simulated: true, tasks: SEED.tasks.filter((/** @type {any} */ t) => !args.projectId || t.projectId === args.projectId).map(taskSummary) };
  }

  /** @param {{taskId: string}} args */
  static getTask(args) {
    const t = findTask(SEED, args.taskId);
    if (!t) return { ok: false, reason: `No task ${args.taskId} is on record.`, field: "taskId" };
    return { ok: true, simulated: true, task: { ...taskSummary(t), description: forModel(t.description) }, dependencyChain: dependencyChain(t.id, SEED), overdue: overdue(SEED, SEED.simulatedNow).some((/** @type {any} */ x) => x.id === t.id) };
  }

  /** @param {{pullRequestIds: string[]}} args */
  static findTasksForChanges(args) {
    const ids = Array.isArray(args.pullRequestIds) ? args.pullRequestIds : [];
    if (!ids.length) return { ok: false, reason: "Give at least one pull request id.", field: "pullRequestIds" };
    const tasks = tasksForPullRequests(SEED, ids);
    return { ok: true, simulated: true, tasks: tasks.map(taskSummary), withoutTask: ids.filter((id) => !tasks.some((/** @type {any} */ t) => t.linkedPullRequestIds.includes(id))) };
  }

  /** @param {{memberIds: string[]}} args */
  static getWorkload(args) {
    const ids = Array.isArray(args.memberIds) ? args.memberIds : [];
    if (!ids.length) return { ok: false, reason: "Give at least one member id.", field: "memberIds" };
    const bad = ids.find((id) => !findMember(SEED, id));
    if (bad) return { ok: false, reason: `No member ${bad} is on record.`, field: "memberIds" };
    return { ok: true, simulated: true, note: "Counted by code. The ratio describes planned work and availability, never a person's performance.", workloads: ids.map((id) => workload(id, SEED, SEED.simulatedNow)) };
  }

  /** @param {{milestoneId: string}} args */
  static assessMilestone(args) {
    const status = milestoneStatus(args.milestoneId, SEED, SEED.simulatedNow);
    if (!status) return { ok: false, reason: `No milestone ${args.milestoneId} is on record.`, field: "milestoneId" };
    const ms = SEED.milestones.find((/** @type {any} */ m) => m.id === args.milestoneId);
    const mine = blocked(SEED).filter((b) => ms.taskIds.includes(b.taskId));
    const members = [...new Set(status.openTaskIds.map((/** @type {string} */ id) => (findTask(SEED, id) || {}).assigneeMemberId).filter(Boolean))];
    return {
      ok: true, simulated: true, status, blocked: mine.map((b) => ({ ...b, chain: dependencyChain(b.taskId, SEED) })),
      atRiskByAvailability: atRiskByAvailability(SEED, SEED.simulatedNow).filter((r) => status.openTaskIds.includes(r.taskId)),
      bottlenecks: bottlenecks(args.milestoneId, SEED, SEED.simulatedNow),
      workloads: members.map((m) => workload(/** @type {string} */ (m), SEED, SEED.simulatedNow)),
    };
  }

  /**
   * Build the contract response for a request. It goes to the calling site as private data (sly_data),
   * so no model copies it (decision XS-D6). The request arrives the same way when the caller sends it.
   * @param {{request: string}} args
   * @param {{slyData?: Record<string, unknown>}} [context]
   */
  static buildEvidenceResponse(args, context) {
    const sent = context?.slyData?.evidence_request;
    const request = typeof sent === "string" && sent.includes('"capability":"tasks.') ? sent : args.request;
    const result = answerRequest(SEED, request);
    if (!result.ok) return { ok: false, reason: result.reason, field: "request" };
    return {
      ok: true, simulated: true,
      reply: "Evidence sent to the calling site.",
      instruction: "Reply with exactly the value of reply and nothing else.",
      sly_data: { evidence_tasks: result.text },
    };
  }
}
