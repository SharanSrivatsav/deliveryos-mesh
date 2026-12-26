// @ts-check
// The page object, exported as App.page. The page's buttons and the assistant's actions call the same
// methods (skill site_actions.md). It holds only view state: nothing here changes data.
import { TasksCore } from "./core.js";

/** The page object. */
export class App {
  static page = {
    /** What the visitor sees now. Read-only copy. */
    getState() {
      return { ...TasksCore.overview(), selectedTaskId: App.page.selectedTaskId };
    },
    selectedTaskId: /** @type {string | null} */ (null),
    /** @param {string} id */
    selectTask(id) {
      if (!TasksCore.taskIds().includes(id)) return { ok: false, reason: `No task ${id} is on record.`, field: "taskId" };
      App.page.selectedTaskId = id;
      return { ok: true };
    },
    listTasks: TasksCore.listTasks,
    getTask: TasksCore.getTask,
    findTasksForChanges: TasksCore.findTasksForChanges,
    getWorkload: TasksCore.getWorkload,
    assessMilestone: TasksCore.assessMilestone,
    buildEvidenceResponse: TasksCore.buildEvidenceResponse,
  };
}
