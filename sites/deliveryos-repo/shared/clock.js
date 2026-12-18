// copied from shared/clock.js sha256:2e5c8f43c75256eba16bf9696bb0df5115c997a86f52141671b39300d013b335 by tools/sync-shared.mjs. Do not edit; edit the source.
// @ts-check
// The only place that reads the time (coding-conventions section 6).

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** Time source. Real time for message timestamps, a fixed simulated "now" for seed data. */
export class Clock {
  /** The simulated "now" every seed date is relative to: Wednesday 2026-12-09 10:00 UTC. */
  static SIMULATED_NOW = "2026-12-09T10:00:00.000Z";

  /** @type {Date | null} */
  static fixedAt = null;

  /** Real time, or the fixed time a test set. @returns {Date} */
  static now() {
    return Clock.fixedAt ? new Date(Clock.fixedAt.getTime()) : new Date();
  }

  /** Make now() return a fixed time. For tests.
   * @param {string | null} iso */
  static fix(iso) {
    Clock.fixedAt = iso === null ? null : new Date(iso);
  }

  /** The simulated "now" used by seed data. @returns {Date} */
  static simulatedNow() {
    return new Date(Clock.SIMULATED_NOW);
  }

  /** UTC ISO 8601 with a trailing Z. @param {Date} [date] @returns {string} */
  static iso(date = Clock.now()) {
    return date.toISOString();
  }

  /** Weekday name in UTC. @param {string | Date} value @returns {string} */
  static weekday(value) {
    return WEEKDAYS[new Date(value).getUTCDay()];
  }

  /** A date with its weekday, for people and for models that have no clock.
   * @param {string | Date} value @returns {string} such as "Wednesday 2026-12-09" */
  static formatDate(value) {
    const iso = new Date(value).toISOString();
    return `${Clock.weekday(value)} ${iso.slice(0, 10)}`;
  }

  /** A date and time with its weekday. @param {string | Date} value @returns {string} */
  static formatDateTime(value) {
    const iso = new Date(value).toISOString();
    return `${Clock.weekday(value)} ${iso.slice(0, 10)} ${iso.slice(11, 16)} UTC`;
  }
}
