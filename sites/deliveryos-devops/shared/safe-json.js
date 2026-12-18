// copied from shared/safe-json.js sha256:26c6ac27a307363bae2f1a1d99386ca553facfc5dce9594bb1b60907537ae154 by tools/sync-shared.mjs. Do not edit; edit the source.
// @ts-check
// Strict JSON handling for untrusted text (SEC-06, contract rules S-2, S-3, S-4).
// JSON.parse keeps the last of two duplicate keys, so duplicates are found by scanning first.

/** Keys that are never accepted. */
export const BANNED_KEYS = new Set(["__proto__", "constructor", "prototype"]);

/** Where a string token ends. @param {string} text @param {number} start index of the opening quote @returns {number} */
function stringEnd(text, start) {
  for (let i = start + 1; i < text.length; i += 1) {
    if (text[i] === "\\") {
      i += 1;
    } else if (text[i] === '"') {
      return i;
    }
  }
  return -1;
}

/**
 * Scan JSON text without building values: depth, duplicate keys and banned keys.
 * @param {string} text
 * @param {number} [maxDepth]
 * @returns {{ok: true} | {ok: false, reason: string}}
 */
export function scan(text, maxDepth = 6) {
  /** @type {{type: string, keys: Set<string>, expectKey: boolean}[]} */
  const stack = [];
  let i = 0;
  while (i < text.length) {
    const c = text[i];
    if (c === '"') {
      const end = stringEnd(text, i);
      if (end < 0) {
        return { ok: false, reason: "unterminated string" };
      }
      const top = stack[stack.length - 1];
      if (top && top.type === "o" && top.expectKey) {
        let key;
        try {
          key = JSON.parse(text.slice(i, end + 1));
        } catch (error) {
          return { ok: false, reason: "invalid key" };
        }
        if (BANNED_KEYS.has(key)) {
          return { ok: false, reason: `banned key "${key}"` };
        }
        if (top.keys.has(key)) {
          return { ok: false, reason: `duplicate key "${key}"` };
        }
        top.keys.add(key);
        top.expectKey = false;
      }
      i = end + 1;
      continue;
    }
    if (c === "{" || c === "[") {
      if (stack.length + 1 > maxDepth) {
        return { ok: false, reason: `nesting deeper than ${maxDepth}` };
      }
      stack.push({ type: c === "{" ? "o" : "a", keys: new Set(), expectKey: c === "{" });
    } else if (c === "}" || c === "]") {
      stack.pop();
    } else if (c === ",") {
      const top = stack[stack.length - 1];
      if (top && top.type === "o") {
        top.expectKey = true;
      }
    }
    i += 1;
  }
  return { ok: true };
}

/**
 * Copy a parsed value field by field into fresh objects. Nothing is spread or merged.
 * @param {any} value
 * @returns {any}
 */
export function cloneSafe(value) {
  if (Array.isArray(value)) {
    const out = [];
    for (const item of value) {
      out.push(cloneSafe(item));
    }
    return out;
  }
  if (value !== null && typeof value === "object") {
    /** @type {Record<string, any>} */
    const out = {};
    for (const key of Object.keys(value)) {
      if (BANNED_KEYS.has(key)) {
        throw new Error(`banned key "${key}"`);
      }
      Object.defineProperty(out, key, { value: cloneSafe(value[key]), enumerable: true, writable: true, configurable: true });
    }
    return out;
  }
  return value;
}

/**
 * Parse text that must be exactly one JSON object.
 * @param {string} text
 * @param {number} [maxDepth]
 * @returns {{ok: true, value: Record<string, any>} | {ok: false, reason: string}}
 */
export function parseStrict(text, maxDepth = 6) {
  const trimmed = text.trim();
  if (!trimmed.startsWith("{") || !trimmed.endsWith("}")) {
    return { ok: false, reason: "the text is not exactly one JSON object" };
  }
  const scanned = scan(trimmed, maxDepth);
  if (!scanned.ok) {
    return scanned;
  }
  let parsed;
  try {
    parsed = JSON.parse(trimmed);
  } catch (error) {
    return { ok: false, reason: "the text is not valid JSON" };
  }
  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
    return { ok: false, reason: "the text is not a JSON object" };
  }
  return { ok: true, value: cloneSafe(parsed) };
}

/** UTF-8 byte length. @param {string} text @returns {number} */
export function byteLength(text) {
  return new TextEncoder().encode(text).length;
}
