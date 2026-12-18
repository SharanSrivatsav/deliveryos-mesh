// @ts-check
// The reads this site shares with callers. DevOps is the caller in a star topology (decision D-9): the
// peers call nobody, so this site shares nothing. The bridge page exists because the manifest declares
// one (decision D-3), and it exposes no action to any origin.

class BridgeActions {
  /** @param {{register: (action: any) => void}} _actions */
  static registerActions(_actions) {
    // Intentionally empty: no read is shared with another site.
  }
}

export const registerActions = BridgeActions.registerActions;
