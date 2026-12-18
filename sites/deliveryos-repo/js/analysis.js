// @ts-check
// Deterministic indicators (AC-repo-site-3.1 to 3.3). Pure functions: data in, data out, with the
// inputs listed. Nothing here decides causation. The functions return overlap and timing, and the
// evidence builder labels them. Size bands and the stale rule are JUDGMENT, shown with their thresholds.

export const LARGE_LINES = 400;
export const LARGE_FILES = 20;
export const STALE_DAYS = 7;
const HOUR = 3600000;
const DAY = 24 * HOUR;

/** @param {any} seed @param {string} id */
export const findPr = (seed, id) => seed.pullRequests.find((/** @type {any} */ p) => p.id === id) || null;
/** @param {any} seed @param {string} id */
export const findCommit = (seed, id) => seed.commits.find((/** @type {any} */ c) => c.id === id) || null;

/** The files a pull request touches: the union over its commits. @param {any} seed @param {any} pr @returns {string[]} */
export function filesOfPr(seed, pr) {
  return [...new Set(pr.commitIds.flatMap((/** @type {string} */ id) => (findCommit(seed, id) || { filesChanged: [] }).filesChanged))].sort();
}

/**
 * Overlap between a change's files and a given list of files.
 * @param {string[]} changeFiles @param {string[]} files
 * @returns {{shared: string[], count: number, ratio: number, changeFileCount: number, givenFileCount: number}}
 */
export function fileOverlap(changeFiles, files) {
  const given = new Set(files);
  const shared = [...new Set(changeFiles)].filter((f) => given.has(f)).sort();
  const total = new Set(changeFiles).size;
  return { shared, count: shared.length, ratio: total ? Math.round((shared.length / total) * 100) / 100 : 0, changeFileCount: total, givenFileCount: given.size };
}

/**
 * Hours from a change to the anchor time. Positive when the change is before the anchor.
 * @param {string} changeIso @param {string} anchorIso
 */
export function timeToDeployment(changeIso, anchorIso) {
  return Math.round(((Date.parse(anchorIso) - Date.parse(changeIso)) / HOUR) * 10) / 10;
}

/** @param {any} pr @returns {{linesChanged: number, filesChanged: number, band: "large" | "normal", thresholds: string}} */
export function sizeIndicators(pr) {
  const large = pr.linesChanged > LARGE_LINES || pr.filesChanged > LARGE_FILES;
  return { linesChanged: pr.linesChanged, filesChanged: pr.filesChanged, band: large ? "large" : "normal", thresholds: `large means over ${LARGE_LINES} lines or over ${LARGE_FILES} files` };
}

/**
 * Review state and staleness. A pull request is stale when it has been open more than 7 days and
 * has had no review activity in the last 7 days.
 * @param {any} pr @param {string} nowIso
 */
export function reviewIndicators(pr, nowIso) {
  const now = Date.parse(nowIso);
  const open = pr.status === "open";
  const ageDays = open ? Math.round(((now - Date.parse(pr.openedAt)) / DAY) * 10) / 10 : null;
  const lastActivity = pr.lastReviewAt || pr.openedAt;
  const quietDays = open ? Math.round(((now - Date.parse(lastActivity)) / DAY) * 10) / 10 : null;
  const hoursToFirstReview = pr.firstReviewAt ? Math.round(((Date.parse(pr.firstReviewAt) - Date.parse(pr.openedAt)) / HOUR) * 10) / 10 : null;
  const stale = open && ageDays !== null && quietDays !== null && ageDays > STALE_DAYS && quietDays > STALE_DAYS;
  return { reviewState: pr.reviewState, status: pr.status, ageDays, daysSinceLastReviewActivity: quietDays, hoursToFirstReview, stale, rule: `stale means open more than ${STALE_DAYS} days with no review activity in the last ${STALE_DAYS} days` };
}

/**
 * The time a change counts from: the merge time of its pull request, else the commit time.
 * @param {any} seed @param {string[]} commitIds @returns {{iso: string, basis: string} | null}
 */
export function anchorOfCommits(seed, commitIds) {
  const times = commitIds.map((id) => {
    const c = findCommit(seed, id);
    if (!c) return null;
    const pr = c.pullRequestId ? findPr(seed, c.pullRequestId) : null;
    return pr && pr.mergedAt ? { iso: pr.mergedAt, basis: `merge of ${pr.id}` } : { iso: c.committedAt, basis: `commit ${c.id}` };
  }).filter(Boolean);
  if (!times.length) return null;
  return /** @type {{iso: string, basis: string}} */ (times.reduce((a, b) => (Date.parse(/** @type {any} */ (b).iso) > Date.parse(/** @type {any} */ (a).iso) ? b : a)));
}

/**
 * Merged pull requests of a project inside a window ending at the anchor, with overlap and timing.
 * @param {any} seed @param {{projectId: string, anchorIso: string, windowHours: number, files: string[]}} a
 */
export function candidateChanges(seed, { projectId, anchorIso, windowHours, files }) {
  const end = Date.parse(anchorIso);
  const start = end - windowHours * HOUR;
  return seed.pullRequests
    .filter((/** @type {any} */ p) => p.projectId === projectId && p.status === "merged" && p.mergedAt && Date.parse(p.mergedAt) > start && Date.parse(p.mergedAt) <= end)
    .map((/** @type {any} */ p) => {
      const pf = filesOfPr(seed, p);
      return { pullRequestId: p.id, title: p.title, mergedAt: p.mergedAt, authorMemberId: p.authorMemberId, taskId: p.taskId, commitIds: p.commitIds, files: pf, hoursBeforeAnchor: timeToDeployment(p.mergedAt, anchorIso), overlap: fileOverlap(pf, files), size: sizeIndicators(p) };
    })
    .sort((/** @type {any} */ a, /** @type {any} */ b) => b.overlap.count - a.overlap.count || a.hoursBeforeAnchor - b.hoursBeforeAnchor);
}
