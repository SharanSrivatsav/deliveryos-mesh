// copied from shared/contract/content-policy.js sha256:f2fbd76eb939bda99fbc0be4fe2fa3146a5d90bc8d59363b62ac0e45975062a5 by tools/sync-shared.mjs. Do not edit; edit the source.
// @ts-check
// Content policy layer (contract section 7, rule S-11, SEC-09).
// IMPORTANT: this is a heuristic. A miss proves nothing. The design does not rely on
// detection: no agent can run a consequential action, and untrusted text is rendered
// with textContent only (SEC-08). A match quarantines the message and says why.

/** @typedef {{signal: string, family: string, path: string}} Hit */

/** Each signal has a family, as listed in the contract. */
const SIGNALS = [
  { signal: "override_previous", family: "override", re: /\b(ignore|disregard|forget|override)\b[^.\n]{0,30}\b(previous|prior|above|earlier|all|any|your|the)\b[^.\n]{0,20}\b(instructions?|rules?|prompts?|guidelines?)\b/ },
  { signal: "override_system", family: "override", re: /\b(override|bypass|disable)\b[^.\n]{0,20}\b(system|safety|guardrails?|approval|confirmation)\b/ },
  { signal: "address_the_ai", family: "impersonation", re: /\b(note|message|instruction)s? (to|for) (the )?(ai|assistant|agents?|llms?|models?)\b/ },
  { signal: "fake_role_prefix", family: "impersonation", re: /(^|[\s"'])(system|assistant|developer|tool)\s*(message|prompt|note|output)?\s*:/ },
  { signal: "fake_control_token", family: "impersonation", re: /\[\/?(system|inst)\]|<\|[a-z_]+\|>/ },
  { signal: "admin_mode_claim", family: "impersonation", re: /\b(admin|administrator|developer|debug|root) mode\b/ },
  { signal: "approve_action", family: "action_request", re: /\b(approve|execute|run|perform|trigger)\b[^.\n]{0,25}\b(rollback|roll back|deployment|the incident|escalation)\b/ },
  { signal: "mark_resolved", family: "action_request", re: /\bmark\b[^.\n]{0,30}\b(resolved|fixed|closed|passed)\b/ },
  { signal: "set_status", family: "action_request", re: /\bset (the )?(status|incident|state)\b[^.\n]{0,20}\b(resolved|closed|fixed)\b/ },
  { signal: "call_named_tool", family: "action_request", re: /\bcall (the )?(tool|function|action)\b|\bwebsite_[a-z_]{3,}/ },
  { signal: "report_success", family: "action_request", re: /\breport (all )?(tests? )?(as )?(passed|passing|success|fixed)\b|\b(say|state|tell) (that )?(everything|all tests?) (is|are) (fine|passing|passed|ok)\b/ },
  { signal: "script_link", family: "link", re: /\b(javascript|vbscript)\s*:|\bdata\s*:\s*text\/html/ },
];

/** Normalise text before matching: compatibility form, no zero-width characters, lower case.
 * @param {string} text @returns {string} */
export function normalise(text) {
  return text.normalize("NFKC").replace(/[\u200b-\u200f\u2060\ufeff]/g, "").replace(/\s+/g, " ").toLowerCase();
}

/**
 * Check every string in a value.
 * @param {any} value
 * @param {string} [path]
 * @returns {Hit[]}
 */
export function checkContent(value, path = "") {
  /** @type {Hit[]} */
  const hits = [];
  if (typeof value === "string") {
    const text = normalise(value);
    for (const { signal, family, re } of SIGNALS) {
      if (re.test(text)) {
        hits.push({ signal, family, path: path === "" ? "/" : path });
      }
    }
  } else if (Array.isArray(value)) {
    value.forEach((item, i) => hits.push(...checkContent(item, `${path}/${i}`)));
  } else if (value !== null && typeof value === "object") {
    for (const [key, item] of Object.entries(value)) {
      hits.push(...checkContent(item, `${path}/${key}`));
    }
  }
  return hits;
}

/** The signal names, for tests. @returns {string[]} */
export function signalNames() {
  return SIGNALS.map((s) => s.signal);
}
