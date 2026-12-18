// @ts-check
// Per-request deadlines. DevOps runs its own timer for each pending request, because the runtime
// may keep waiting for a stuck peer (SEC-27). Timers are injected so tests need no real waiting.

export class Deadlines {
  /** @param {{set?: (fn: () => void, ms: number) => any, clear?: (h: any) => void}} [timers] */
  constructor(timers = {}) {
    this.set = timers.set || ((fn, ms) => setTimeout(fn, ms));
    this.clear = timers.clear || ((h) => clearTimeout(h));
    /** @type {Map<string, any>} */
    this.handles = new Map();
  }

  /** @param {string} requestId @param {number} ms @param {() => void} onExpire */
  start(requestId, ms, onExpire) {
    this.cancel(requestId);
    this.handles.set(requestId, this.set(() => { this.handles.delete(requestId); onExpire(); }, ms));
  }

  /** @param {string} requestId */
  cancel(requestId) {
    const h = this.handles.get(requestId);
    if (h !== undefined) { this.clear(h); this.handles.delete(requestId); }
  }

  /** Cancel everything, for Reset demo data. */
  cancelAll() { for (const id of [...this.handles.keys()]) this.cancel(id); }
}
