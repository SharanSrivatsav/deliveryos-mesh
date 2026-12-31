// copied from shared/plain-reply.js sha256:17198c621c8cb0d37443fc9ce1e4fa80b0ddef576657f82f50df6bce42aacba2 by tools/sync-shared.mjs. Do not edit; edit the source.
// @ts-check
// Keeps code out of the chat reply (decision UI-2). The model is asked to write plain sentences, but it
// can still paste a tool result or an internal label. This changes only the text the visitor sees: the
// runtime has already stored its own history, and evidence never comes from this text.

const FALLBACK = "I couldn't put that answer into words. Please ask again.";

/**
 * The index just past the bracket that closes the one at `start`, skipping brackets inside strings.
 * @param {string} text
 * @param {number} start
 * @returns {number} -1 when it never closes.
 */
function closingIndex(text, start) {
  let depth = 0;
  let inString = false;
  for (let i = start; i < text.length; i += 1) {
    const ch = text[i];
    if (inString) {
      if (ch === "\\") i += 1;
      else if (ch === "\"") inString = false;
    } else if (ch === "\"") inString = true;
    else if (ch === "{" || ch === "[") depth += 1;
    else if (ch === "}" || ch === "]") {
      depth -= 1;
      if (depth === 0) return i + 1;
    }
  }
  return -1;
}

/** Remove every JSON object, and array of objects, that parses. @param {string} text @returns {string} */
function removeJson(text) {
  let out = "";
  let from = 0;
  for (const match of text.matchAll(/\{(?=\s*")|\[(?=\s*\{)/g)) {
    if (match.index < from) continue;
    const end = closingIndex(text, match.index);
    if (end < 0) continue;
    try {
      JSON.parse(text.slice(match.index, end));
    } catch {
      continue;
    }
    out += text.slice(from, match.index);
    from = end;
  }
  return out + text.slice(from);
}

/** Turn the evidence contract's codes into words, and drop finding ids. @param {string} text @returns {string} */
function removeCodes(text) {
  return text
    .replace(/`?\b(?:[a-z-]+\/)?fnd_[a-z]+\d+(?:-[a-z]?\d+)?\b`?/g, "")
    .replace(/`?\bVERIFIED_FACT\b`?/g, "Verified fact")
    .replace(/`?\bAGENT_FINDING\b`?/g, "Finding")
    .replace(/`?\blikely_cause\b`?/g, "likely cause")
    .replace(/[ \t]+\([ \t,]*\)/g, "")
    .replace(/^([ \t]*[-*][ \t])?[ \t]*\(((?:Verified fact|Finding)[^)\n]*)\)[ \t]*:/gm, "$1$2:");
}

/**
 * The reply as the visitor should see it.
 * @param {string} text The model's final answer.
 * @returns {string} The same answer without JSON and internal codes.
 */
export function plainReply(text) {
  if (!text) return text;
  const cleaned = removeCodes(removeJson(text))
    .replace(/```[a-z]*\s*```/gi, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return cleaned || FALLBACK;
}

/**
 * Show every final answer of this page's assistant through plainReply(). Partner answers are not
 * touched: they run inside the runtime, not through runTurn().
 * @param {any} engine The runtime's engine.
 * @returns {boolean} True when the filter is in place.
 */
export function showPlainReplies(engine) {
  const runTurn = engine.runTurn;
  if (typeof runTurn !== "function") return false;
  engine.runTurn = async function runPlainTurn(/** @type {any[]} */ ...args) {
    const result = await runTurn.apply(this, args);
    if (result && typeof result.text === "string") result.text = plainReply(result.text);
    return result;
  };
  return true;
}
