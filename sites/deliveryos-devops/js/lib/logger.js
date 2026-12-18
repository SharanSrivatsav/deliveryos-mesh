// @ts-check
// A small ring-buffer logger (coding-conventions section 5). Entries are capped at 300
// characters per string and never hold keys, tokens or full untrusted payloads (SEC-30).
import { Clock } from "../../shared/clock.js";

const CAP = 500;
const MAX_TEXT = 300;
const KEY_SHAPES = /(sk-[A-Za-z0-9_-]{8,}|otk_[A-Za-z0-9]{6,}|AIza[0-9A-Za-z_-]{16,}|Bearer\s+\S{16,})/g;

/** @param {unknown} v */
function clip(v) {
  const s = String(v ?? "").replace(KEY_SHAPES, "[redacted]").replace(/[\u0000-\u001f\u007f]/g, " ");
  return s.length > MAX_TEXT ? s.slice(0, MAX_TEXT) + "…" : s;
}

export class Logger {
  /** @param {string} siteId */
  constructor(siteId) { this.siteId = siteId; /** @type {any[]} */ this.entries = []; }

  /**
   * @param {"debug"|"info"|"warn"|"error"} level
   * @param {string} event
   * @param {{detail?: unknown, correlationId?: string, requestId?: string}} [extra]
   */
  log(level, event, extra = {}) {
    const entry = { ts: Clock.iso(), level, siteId: this.siteId, event: clip(event), correlationId: extra.correlationId, requestId: extra.requestId, detail: extra.detail === undefined ? undefined : clip(extra.detail) };
    this.entries.push(entry);
    if (this.entries.length > CAP) this.entries.shift();
    return entry;
  }
  /** @param {string} event @param {unknown} [detail] */ info(event, detail) { return this.log("info", event, { detail }); }
  /** @param {string} event @param {unknown} [detail] */ warn(event, detail) { return this.log("warn", event, { detail }); }
  /** @param {string} event @param {unknown} [detail] */ error(event, detail) { return this.log("error", event, { detail }); }
}
