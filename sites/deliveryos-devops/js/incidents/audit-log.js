// @ts-check
// The audit log is a product feature, not a debug log (SEC-30). It is append-only: this class
// has no update or delete. Only Reset demo data clears it, and that writes a `reset` event.
import { Clock } from "../../shared/clock.js";
import { Ids } from "../../shared/ids.js";

export const AUDIT_KINDS = Object.freeze(["acknowledge", "assign", "approve", "reject", "escalate", "resolve", "execute_simulated", "untrusted_attempt", "cross_site_call", "quarantine", "reset", "open", "approval_request", "decision_blocked", "investigate", "conclude"]);
const MAX_DETAIL = 300;

/** @param {unknown} v */
function valid(v) {
  return Array.isArray(v) && v.every((e) => e && typeof e === "object" && typeof e.id === "string" && typeof e.ts === "string" && AUDIT_KINDS.includes(e.kind) && typeof e.detail === "string");
}

export class AuditLog {
  /** @param {import("../lib/store.js").Store} store */
  constructor(store) {
    this.store = store;
    /** @type {any[]} */
    this.events = store.load("audit", valid, []);
  }

  /**
   * Append one event. The detail is clipped and cleaned, and never holds a key.
   * @param {string} kind
   * @param {{incidentId?: string, subjectId?: string, detail?: string}} [fields]
   */
  append(kind, fields = {}) {
    if (!AUDIT_KINDS.includes(kind)) throw new Error(`Unknown audit kind ${kind}`);
    const detail = String(fields.detail ?? "").replace(/[\u0000-\u001f\u007f<>`]/g, " ").slice(0, MAX_DETAIL);
    const event = { id: Ids.mint("aud"), ts: Clock.iso(), kind, incidentId: fields.incidentId, subjectId: fields.subjectId, detail };
    this.events = [...this.events, event];
    this.store.save("audit", this.events);
    return event;
  }

  /** @returns {readonly any[]} */
  all() { return this.events; }

  /** Used only by Reset demo data, after the stores are cleared. */
  startFresh() { this.events = []; }
}
