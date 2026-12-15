// @ts-check
// Registers the Testing site's operations for the assistant on its own page.
// agent-manifest.json loads this module through "actions.module". Only the names in
// "actions.agentTools" become model tools, called website_<name>.
// Imported by the same URL the page uses (no ?v= query), so the actions share the page's state.
import { App } from "./js/page.js";
import { readActions } from "./js/actions-table.js";

/**
 * Registers every action as a read. This site registers no write and no irreversible action,
 * so the confirmation dialog never opens here.
 */
class SiteActions {
  /** @param {{register: (definition: any) => void}} actions the runtime registry facade */
  static registerActions(actions) {
    for (const action of readActions((/** @type {string} */ method) => (/** @type {any} */ args) => /** @type {any} */ (App.page)[method](args))) {
      actions.register(action);
    }
  }
}

// The runtime calls the module's registerActions export.
export const registerActions = SiteActions.registerActions;
