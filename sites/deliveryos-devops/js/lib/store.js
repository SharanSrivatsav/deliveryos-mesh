// @ts-check
// Versioned, namespaced JSON storage (SEC-05, SEC-29). Everything read back is untrusted:
// it is parsed strictly, checked by the caller's validator, and replaced by the fallback on
// any failure. Keys are deliveryos.<siteId>.<store>. No key or token is ever stored here.
import { parseStrict } from "../../shared/safe-json.js";

export const SCHEMA_VERSION = 1;
const MAX_BYTES = 400000;

/** @typedef {{getItem(k: string): string | null, setItem(k: string, v: string): void, removeItem(k: string): void, key(i: number): string | null, readonly length: number}} StorageLike */

/** An in-memory Storage for tests and for browsers that block storage. */
export class MemoryStorage {
  constructor() { /** @type {Map<string, string>} */ this.map = new Map(); }
  /** @param {string} k */ getItem(k) { return this.map.has(k) ? /** @type {string} */ (this.map.get(k)) : null; }
  /** @param {string} k @param {string} v */ setItem(k, v) { this.map.set(k, String(v)); }
  /** @param {string} k */ removeItem(k) { this.map.delete(k); }
  /** @param {number} i */ key(i) { return [...this.map.keys()][i] ?? null; }
  get length() { return this.map.size; }
}

export class Store {
  /** @param {string} siteId @param {StorageLike} storage */
  constructor(siteId, storage) {
    this.siteId = siteId;
    this.storage = storage;
    this.prefix = `deliveryos.${siteId}.`;
  }

  /** @param {string} name */
  key(name) { return this.prefix + name; }

  /**
   * Read one store. Returns the fallback when the entry is missing, too large, corrupt, from
   * another schema version, carries a banned key, or fails the validator.
   * @template T
   * @param {string} name
   * @param {(value: unknown) => boolean} validate
   * @param {T} fallback
   * @returns {T}
   */
  load(name, validate, fallback) {
    let text = null;
    try { text = this.storage.getItem(this.key(name)); } catch { return fallback; }
    if (text === null || text.length > MAX_BYTES) return fallback;
    const parsed = parseStrict(text, 12);
    if (!parsed.ok) return fallback;
    const wrapper = parsed.value;
    if (!wrapper || wrapper.schemaVersion !== SCHEMA_VERSION || !("value" in wrapper)) return fallback;
    try { return validate(wrapper.value) ? wrapper.value : fallback; } catch { return fallback; }
  }

  /**
   * Write one store. Returns { ok: false, reason } when the browser refuses (quota, private mode).
   * @param {string} name @param {unknown} value
   * @returns {{ok: true} | {ok: false, reason: string}}
   */
  save(name, value) {
    try {
      const text = JSON.stringify({ schemaVersion: SCHEMA_VERSION, value });
      if (text.length > MAX_BYTES) return { ok: false, reason: `${name} is larger than the storage limit` };
      this.storage.setItem(this.key(name), text);
      return { ok: true };
    } catch (error) {
      return { ok: false, reason: `Browser storage refused the write: ${String(error && /** @type {any} */ (error).message || error).slice(0, 120)}` };
    }
  }

  /** Remove every store of this site. It never touches other keys, such as the runtime's own. */
  clearAll() {
    const doomed = [];
    for (let i = 0; i < this.storage.length; i++) {
      const k = this.storage.key(i);
      if (k && k.startsWith(this.prefix)) doomed.push(k);
    }
    for (const k of doomed) this.storage.removeItem(k);
    return doomed.length;
  }
}
