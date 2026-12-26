// @ts-check
// Deterministic workload and dependency analysis (AC-tasks-site-3.1 to 3.4). Pure functions: data in,
// data out, with the inputs listed. They describe work and availability. They never rate a person:
// there is no measure of performance, speed or productivity anywhere in this module.
// Formula (docs/data-model.md section 4.4): loadRatio = remainingHoursInWindow / availableHours.

export const WINDOW_DAYS = 14;
export const OVER = 1.1;
export const UNDER = 0.5;
const DAY = 86400000;
const HOURS_PER_DAY = 8;

/** @param {string} ymd @returns {number} UTC midnight */
const dayMs = (ymd) => Date.parse(`${ymd}T00:00:00.000Z`);
/** @param {number} ms */
const ymdOf = (ms) => new Date(ms).toISOString().slice(0, 10);
/** @param {number} ms */
const isWeekday = (ms) => { const d = new Date(ms).getUTCDay(); return d !== 0 && d !== 6; };

/** @param {any} seed @param {string} id */
export const findTask = (seed, id) => seed.tasks.find((/** @type {any} */ t) => t.id === id) || null;
/** @param {any} seed @param {string} id */
export const findMember = (seed, id) => seed.members.find((/** @type {any} */ m) => m.id === id) || null;

/** The 14 day window from the simulated now. @param {string} nowIso @returns {{from: string, to: string, lastDay: string}} */
export function windowOf(nowIso) {
  const start = dayMs(nowIso.slice(0, 10));
  return { from: ymdOf(start), to: ymdOf(start + WINDOW_DAYS * DAY), lastDay: ymdOf(start + (WINDOW_DAYS - 1) * DAY) };
}

/**
 * Working days (Monday to Friday) a member is unavailable between two dates, both included.
 * @param {any} member @param {string} fromYmd @param {string} toYmd @returns {string[]}
 */
export function unavailableWorkdays(member, fromYmd, toYmd) {
  /** @type {string[]} */ const out = [];
  for (let d = dayMs(fromYmd); d <= dayMs(toYmd); d += DAY) {
    if (!isWeekday(d)) continue;
    if (member.unavailable.some((/** @type {{from: string, to: string}} */ r) => d >= dayMs(r.from) && d <= dayMs(r.to))) out.push(ymdOf(d));
  }
  return out;
}

/** capacityHoursPerWeek x 2 minus 8 hours per unavailable working day in the window. @param {any} member @param {string} nowIso */
export function availableHours(member, nowIso) {
  const w = windowOf(nowIso);
  const days = unavailableWorkdays(member, w.from, w.lastDay);
  return { hours: member.capacityHoursPerWeek * 2 - days.length * HOURS_PER_DAY, unavailableWorkdays: days };
}

/** @param {any} t */
export const isOpen = (t) => t.status !== "done";

/**
 * The workload of one member, with every input (AC-tasks-site-3.1). Open tasks due on or before the last day
 * of the window count, including tasks that are already overdue, because their hours are still to be done.
 * @param {string} memberId @param {any} seed @param {string} nowIso
 */
export function workload(memberId, seed, nowIso) {
  const member = findMember(seed, memberId);
  if (!member) return null;
  const w = windowOf(nowIso);
  const avail = availableHours(member, nowIso);
  const today = nowIso.slice(0, 10);
  const mine = seed.tasks.filter((/** @type {any} */ t) => t.assigneeMemberId === memberId && isOpen(t) && dayMs(t.dueDate) <= dayMs(w.to));
  const remaining = Math.round(mine.reduce((s, /** @type {any} */ t) => s + t.remainingHours, 0) * 10) / 10;
  const loadRatio = avail.hours > 0 ? remaining / avail.hours : Infinity;
  const band = loadRatio > OVER ? "overallocated" : loadRatio < UNDER ? "underused" : "normal";
  return {
    id: `WL-${memberId}-${today.replaceAll("-", "")}`, memberId, role: member.role, window: { from: w.from, to: w.to },
    remainingHoursInWindow: remaining, availableHours: avail.hours, capacityHoursPerWeek: member.capacityHoursPerWeek,
    unavailableWorkdays: avail.unavailableWorkdays, loadRatio, loadRatioRounded: Math.round(loadRatio * 100) / 100, band,
    thresholds: `overallocated means above ${OVER}, underused means below ${UNDER} (a judgment shared with the delivery health model)`,
    formula: "loadRatio = remainingHoursInWindow / availableHours; availableHours = capacityHoursPerWeek x 2 - 8 x unavailable working days in the window",
    inputs: mine.map((/** @type {any} */ t) => ({ taskId: t.id, remainingHours: t.remainingHours, dueDate: t.dueDate, overdue: dayMs(t.dueDate) < dayMs(today) })),
  };
}

/** Open tasks whose due date is before today. @param {any} seed @param {string} nowIso */
export function overdue(seed, nowIso) {
  const today = dayMs(nowIso.slice(0, 10));
  return seed.tasks.filter((/** @type {any} */ t) => isOpen(t) && dayMs(t.dueDate) < today);
}

/** Tasks with status blocked and their unmet dependencies. @param {any} seed */
export function blocked(seed) {
  return seed.tasks.filter((/** @type {any} */ t) => t.status === "blocked").map((/** @type {any} */ t) => ({
    taskId: t.id, unmet: t.dependsOn.map((/** @type {string} */ id) => findTask(seed, id)).filter((/** @type {any} */ d) => d && isOpen(d)).map((/** @type {any} */ d) => ({ taskId: d.id, status: d.status, assigneeMemberId: d.assigneeMemberId, dueDate: d.dueDate })),
  }));
}

/**
 * The chain of dependsOn links from a task, each with status, assignee id and due date. A cycle is reported
 * and not followed. @param {string} taskId @param {any} seed
 */
export function dependencyChain(taskId, seed) {
  /** @type {any[]} */ const links = [];
  /** @type {Set<string>} */ const seen = new Set([taskId]);
  let cycle = false;
  /** @param {string} id @param {string} from */
  const walk = (id, from) => {
    const t = findTask(seed, id);
    if (!t) { links.push({ from, taskId: id, missing: true }); return; }
    links.push({ from, taskId: t.id, status: t.status, assigneeMemberId: t.assigneeMemberId, dueDate: t.dueDate });
    for (const dep of t.dependsOn) {
      if (seen.has(dep)) { cycle = true; links.push({ from: t.id, taskId: dep, cycle: true }); continue; }
      seen.add(dep);
      walk(dep, t.id);
    }
  };
  const root = findTask(seed, taskId);
  if (!root) return { taskId, found: false, links, cycle };
  for (const dep of root.dependsOn) { if (seen.has(dep)) { cycle = true; continue; } seen.add(dep); walk(dep, taskId); }
  return { taskId, found: true, links, cycle };
}

/**
 * Open tasks whose assignee is unavailable on working days before the due date. A task already overdue is
 * measured over the window instead, because it still has to be finished. @param {any} seed @param {string} nowIso
 */
export function atRiskByAvailability(seed, nowIso) {
  const w = windowOf(nowIso);
  const today = nowIso.slice(0, 10);
  /** @type {any[]} */ const out = [];
  for (const t of seed.tasks) {
    if (!isOpen(t) || !t.assigneeMemberId) continue;
    const m = findMember(seed, t.assigneeMemberId);
    if (!m) continue;
    const to = dayMs(t.dueDate) < dayMs(today) ? w.lastDay : t.dueDate;
    const days = unavailableWorkdays(m, today, to);
    if (days.length) out.push({ taskId: t.id, assigneeMemberId: m.id, dueDate: t.dueDate, overdue: dayMs(t.dueDate) < dayMs(today), unavailableWorkdays: days, measuredUntil: to });
  }
  return out;
}

/** @param {string} milestoneId @param {any} seed @param {string} nowIso */
export function milestoneStatus(milestoneId, seed, nowIso) {
  const ms = seed.milestones.find((/** @type {any} */ m) => m.id === milestoneId);
  if (!ms) return null;
  const tasks = ms.taskIds.map((/** @type {string} */ id) => findTask(seed, id));
  const today = nowIso.slice(0, 10);
  const open = tasks.filter(isOpen);
  return {
    milestoneId: ms.id, projectId: ms.projectId, name: ms.name, dueDate: ms.dueDate,
    daysToDue: Math.round((dayMs(ms.dueDate) - dayMs(today)) / DAY),
    taskCount: tasks.length, openCount: open.length,
    blockedCount: tasks.filter((/** @type {any} */ t) => t.status === "blocked").length,
    overdueCount: open.filter((/** @type {any} */ t) => dayMs(t.dueDate) < dayMs(today)).length,
    dueWithin10Days: open.filter((/** @type {any} */ t) => dayMs(t.dueDate) >= dayMs(today) && dayMs(t.dueDate) <= dayMs(today) + 10 * DAY).map((/** @type {any} */ t) => t.id),
    openTaskIds: open.map((/** @type {any} */ t) => t.id),
  };
}

/**
 * Members who hold an overdue task that sits in a blocked chain, and who are overallocated or unavailable
 * in the window. This is a rule over records, not a judgement of a person. @param {string} milestoneId @param {any} seed @param {string} nowIso
 */
export function bottlenecks(milestoneId, seed, nowIso) {
  const ms = seed.milestones.find((/** @type {any} */ m) => m.id === milestoneId);
  if (!ms) return [];
  const today = dayMs(nowIso.slice(0, 10));
  /** @type {Map<string, any>} */ const byMember = new Map();
  for (const b of blocked(seed).filter((x) => ms.taskIds.includes(x.taskId))) {
    for (const u of b.unmet) {
      if (!(dayMs(u.dueDate) < today) || !u.assigneeMemberId) continue;
      const wl = workload(u.assigneeMemberId, seed, nowIso);
      const away = atRiskByAvailability(seed, nowIso).some((r) => r.taskId === u.taskId);
      if (!wl || !(wl.band === "overallocated" || away)) continue;
      const cur = byMember.get(u.assigneeMemberId) || { memberId: u.assigneeMemberId, workloadId: wl.id, loadRatio: wl.loadRatio, band: wl.band, overdueBlockingTaskIds: [], blockedTaskIds: [], unavailable: away };
      cur.overdueBlockingTaskIds.push(u.taskId);
      if (!cur.blockedTaskIds.includes(b.taskId)) cur.blockedTaskIds.push(b.taskId);
      byMember.set(u.assigneeMemberId, cur);
    }
  }
  return [...byMember.values()].sort((a, b) => b.loadRatio - a.loadRatio);
}

/** The least loaded member who is available in the whole window, for advice only. @param {any} seed @param {string} nowIso @param {string[]} exclude */
export function leastLoaded(seed, nowIso, exclude) {
  const all = seed.members.filter((/** @type {any} */ m) => !exclude.includes(m.id)).map((/** @type {any} */ m) => workload(m.id, seed, nowIso)).filter((/** @type {any} */ w) => w && w.unavailableWorkdays.length === 0 && w.band === "underused");
  return all.sort((/** @type {any} */ a, /** @type {any} */ b) => a.loadRatio - b.loadRatio)[0] || null;
}

/** Tasks linked to the given pull requests. @param {any} seed @param {string[]} prIds */
export function tasksForPullRequests(seed, prIds) {
  return seed.tasks.filter((/** @type {any} */ t) => t.linkedPullRequestIds.some((/** @type {string} */ p) => prIds.includes(p)));
}
