// @ts-check
// Registers the page's actions with the runtime. The page's buttons call the same App.page methods.
import { App } from "./js/page.js";
import { agentActions, rollbackAction } from "./js/actions-table.js";

class SiteActions {
  /** @param {{register: (action: any) => void}} actions */
  static registerActions(actions) {
    const wrap = (/** @type {string} */ method) => (/** @type {any} */ args, /** @type {any} */ context) => /** @type {any} */ (App.page)[method](args, context);
    for (const action of agentActions(wrap)) actions.register(action);
    // Registered so the runtime would guard it, but it is not in actions.agentTools or any agent's tools.
    actions.register(rollbackAction(wrap));
  }
}

export const registerActions = SiteActions.registerActions;
