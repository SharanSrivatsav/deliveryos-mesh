// @ts-check
// The reads this site shares with other agent sites through its action bridge.
// A caller's page loads this module in a hidden frame on THIS origin, which has no page.
// So it imports only the operations core and the data, never the page object.
// Only DevOps may call these reads (SEC-20): callerOrigins lists its exact origin, never "*".
import { TestingCore } from "../js/core.js";
import { readActions } from "../js/actions-table.js";

/** Shares the reads with the DevOps site. */
class BridgeActions {
  /**
   * The sites allowed to call these reads, as exact origins with the port.
   * The deployed DevOps origin is https://deliveryos-devops.pages.dev (decision H-3). No test origin is listed:
   * tests that need another caller serve a staged test copy (tools/stage-deploy.mjs --test-callers, decision RP-D3).
   */
  static CALLERS = [
    "https://deliveryos-devops.pages.dev",
  ];

  /** @param {{register: (definition: any) => void}} actions */
  static registerActions(actions) {
    const wrap = (/** @type {string} */ method) => (/** @type {any} */ args, /** @type {any} */ context) => /** @type {any} */ (TestingCore)[method](args, context);
    // A caller gets the evidence builder only, so no record reaches a caller's model except through the
    // contract response that the caller's page validates (decision XS-D6).
    for (const action of readActions(wrap, { availability: "bridge", callerOrigins: BridgeActions.CALLERS })) {
      if (action.name === "build_evidence_response") actions.register(action);
    }
  }
}

// The bridge calls the module's registerActions export.
export const registerActions = BridgeActions.registerActions;
