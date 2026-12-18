// @ts-check
// The page's persistent and in-memory state. Each store is versioned, validated on load and
// replaced by the seed on any failure (AC-devops-site-13.3, SEC-05, SEC-29). Pending requests are
// kept in memory only: a reload ends a pending call, and the page says so.
import { SEED } from "../data/seed.js";
import { Store, MemoryStorage } from "./lib/store.js";
import { Logger } from "./lib/logger.js";
import { AuditLog } from "./incidents/audit-log.js";
import { STATUSES } from "./incidents/incident-manager.js";
import { validApprovals } from "./approvals/approval-gate.js";
import { emptyRegistry, restoreRegistry } from "./mesh/peer-registry.js";

export const SITE_ID = "deliveryos-devops";
export const DEFAULT_SETTINGS = Object.freeze({ peerDeadlineSeconds: 20, reducedMotion: false });
const OUTCOMES = ["accepted", "quarantined", "synthesized", "late"];

/** @param {unknown} v */ const isList = (v) => Array.isArray(v) && v.length < 2000 && v.every((o) => o && typeof o === "object" && typeof o.id === "string");
/** @param {unknown} v */ const validIncidents = (v) => isList(v) && /** @type {any[]} */ (v).every((i) => STATUSES.includes(i.status) && /^sev[1-4]$/.test(i.severity) && typeof i.projectId === "string");
/** @param {unknown} v */ const validComms = (v) => isList(v) && /** @type {any[]} */ (v).every((c) => OUTCOMES.includes(c.outcome) && typeof c.requestId === "string" && typeof c.peerSiteId === "string");
/** @param {unknown} v */ const validSettings = (v) => Boolean(v) && typeof v === "object" && Number.isFinite(/** @type {any} */ (v).peerDeadlineSeconds) && /** @type {any} */ (v).peerDeadlineSeconds >= 5 && /** @type {any} */ (v).peerDeadlineSeconds <= 90;
/** @param {unknown} v */ const validRollbacks = (v) => Boolean(v) && typeof v === "object" && !Array.isArray(v) && Object.values(/** @type {any} */ (v)).every((r) => r && typeof r.toDeploymentId === "string" && typeof r.at === "string");
/** @param {unknown} v */ const validRemarks = (v) => Boolean(v) && typeof v === "object" && !Array.isArray(v) && Object.values(/** @type {any} */ (v)).every((r) => r && typeof r.text === "string");

export class State {
  /** @param {import("./lib/store.js").StorageLike} [storage] */
  constructor(storage) {
    this.store = new Store(SITE_ID, storage || new MemoryStorage());
    this.log = new Logger(SITE_ID);
    /** @type {Set<() => void>} */ this.listeners = new Set();
    /** @type {Map<string, import("./mesh/recorder.js").Pending>} */ this.pending = new Map();
    this.registry = emptyRegistry();
    this.load();
  }

  load() {
    const s = this.store;
    // A peer check the visitor already allowed survives a reload, so they are not asked again for the same answer.
    this.registry = restoreRegistry(s.load("peers", Array.isArray, null)) || emptyRegistry();
    this.incidents = s.load("incidents", validIncidents, structuredClone(SEED.incidents));
    this.investigations = s.load("investigations", isList, /** @type {any[]} */ ([]));
    this.comms = s.load("communications", validComms, /** @type {any[]} */ ([]));
    this.history = s.load("history", isList, /** @type {any[]} */ ([]));
    this.approvals = s.load("approvals", validApprovals, /** @type {any[]} */ ([]));
    this.rollbacks = s.load("rollbacks", validRollbacks, /** @type {Record<string, any>} */ ({}));
    this.remarks = s.load("remarks", validRemarks, /** @type {Record<string, any>} */ ({}));
    this.settings = { ...DEFAULT_SETTINGS, ...s.load("settings", validSettings, { ...DEFAULT_SETTINGS }) };
    this.audit = new AuditLog(s);
  }

  /** @param {"incidents" | "investigations" | "comms" | "history" | "approvals" | "rollbacks" | "remarks" | "settings" | "registry"} name */
  save(name) {
    const key = /** @type {Record<string, string>} */ ({ comms: "communications", registry: "peers" })[name] || name;
    const result = this.store.save(key, /** @type {any} */ (this)[name]);
    if (!result.ok) this.log.warn("save failed", `${name}: ${result.reason}`);
    return result;
  }

  /** Clear every deliveryos.deliveryos-devops.* store and reload the seed. Nothing of the runtime is touched. */
  reset() {
    const cleared = this.store.clearAll();
    this.pending.clear();
    this.registry = emptyRegistry();
    this.load();
    this.audit.startFresh();
    this.audit.append("reset", { detail: `Demo data reset. ${cleared} stored item(s) cleared and the seed reloaded.` });
    return cleared;
  }

  /** @param {() => void} fn @returns {() => void} */
  subscribe(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }

  emit() {
    for (const fn of [...this.listeners]) {
      try { fn(); } catch (error) { this.log.error("listener failed", /** @type {any} */ (error)?.message); }
    }
  }
}
