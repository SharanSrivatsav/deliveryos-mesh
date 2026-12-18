// @ts-check
// The peer registry: which sister sites exist, and what each one publishes. Origins are fixed
// by decisions H-3 and H-7. Capabilities are read from each peer's own agent-manifest.json
// (candidate for open item O-1: tags "capability:<id>"). Nothing here runs a peer's agent.
// Everything a peer returns is untrusted: it is checked and clipped before use (SEC-01).
import { Clock } from "../../shared/clock.js";
import { parseStrict } from "../../shared/safe-json.js";

/** @typedef {{siteId: string, short: string, origin: string, networkName: string, networkUrl: string}} Peer */

/** @param {string} siteId @param {string} short @param {string} origin @param {string} networkName @returns {Peer} */
const peer = (siteId, short, origin, networkName) => ({ siteId, short, origin, networkName, networkUrl: `${origin}/${networkName}` });

export const PEERS = Object.freeze([
  peer("deliveryos-testing", "testing", "https://deliveryos-testing.pages.dev", "deliveryos_testing"),
  peer("deliveryos-repo", "repo", "https://deliveryos-repo.pages.dev", "deliveryos_repo"),
  peer("deliveryos-tasks", "tasks", "https://deliveryos-tasks.pages.dev", "deliveryos_tasks"),
]);

const CAPABILITY = /^(testing|repo|tasks)\.[a-z][a-z0-9_]{2,47}$/;
const FETCH_MS = 5000;

/** @param {string} siteId */
export function peerBySiteId(siteId) { return PEERS.find((p) => p.siteId === siteId) || null; }

/**
 * @typedef {object} RegistryEntry
 * @property {string} siteId
 * @property {string} origin
 * @property {string} networkUrl
 * @property {string} brand
 * @property {string[]} capabilities
 * @property {string | null} lastCheckedAt
 * @property {"reachable" | "unreachable" | "slow" | "not_checked"} status
 * @property {string} [reason]
 */

/**
 * Rebuild the registry from stored state. Stored text is untrusted (SEC-05): origins and urls come from
 * PEERS, never from storage, and every capability is re-checked against the same pattern and prefix.
 * @param {unknown} stored
 * @returns {RegistryEntry[] | null} null when nothing usable was stored
 */
export function restoreRegistry(stored) {
  if (!Array.isArray(stored) || stored.length > 6) return null;
  let any = false;
  const out = PEERS.map((p) => {
    const s = stored.find((e) => e && typeof e === "object" && e.siteId === p.siteId);
    const blank = { siteId: p.siteId, origin: p.origin, networkUrl: p.networkUrl, brand: "", capabilities: /** @type {string[]} */ ([]), lastCheckedAt: null, status: /** @type {RegistryEntry["status"]} */ ("not_checked") };
    if (!s || !["reachable", "unreachable", "slow"].includes(s.status) || typeof s.lastCheckedAt !== "string" || !/^[0-9T:.\-]+Z$/.test(s.lastCheckedAt)) return blank;
    any = true;
    const caps = Array.isArray(s.capabilities) ? s.capabilities.filter((/** @type {unknown} */ c) => typeof c === "string" && CAPABILITY.test(c) && c.startsWith(p.short + ".")).slice(0, 12) : [];
    const brand = typeof s.brand === "string" && /^[\w .,'()-]{1,80}$/.test(s.brand) ? s.brand : "";
    const reason = typeof s.reason === "string" ? s.reason.replace(/[\u0000-\u001f\u007f<>`]/g, " ").slice(0, 160) : undefined;
    return { ...blank, brand, capabilities: caps, lastCheckedAt: s.lastCheckedAt, status: s.status, ...(reason ? { reason } : {}) };
  });
  return any ? out : null;
}

/** @returns {RegistryEntry[]} Entries before any check: nothing is claimed about a peer. */
export function emptyRegistry() {
  return PEERS.map((p) => ({ siteId: p.siteId, origin: p.origin, networkUrl: p.networkUrl, brand: "", capabilities: [], lastCheckedAt: null, status: /** @type {const} */ ("not_checked") }));
}

/**
 * Read what a peer's manifest says about itself. Anything unexpected is dropped.
 * @param {Peer} p
 * @param {string} text
 * @returns {{brand: string, capabilities: string[]} | {error: string}}
 */
export function parseManifest(p, text) {
  if (text.length > 100000) return { error: "the manifest is larger than 100000 characters" };
  const parsed = parseStrict(text, 8);
  if (!parsed.ok) return { error: `the manifest is not safe JSON (${parsed.reason})` };
  const m = parsed.value;
  const network = Array.isArray(m.networks) ? m.networks.find((n) => n && n.name === p.networkName) : null;
  if (!network) return { error: `the manifest lists no network named ${p.networkName}` };
  const tags = Array.isArray(network.tags) ? network.tags : [];
  const capabilities = tags
    .filter((t) => typeof t === "string" && t.startsWith("capability:"))
    .map((t) => t.slice(11))
    .filter((c) => CAPABILITY.test(c) && c.startsWith(p.short + "."))
    .slice(0, 12);
  const brand = typeof m.brand === "string" && /^[\w .,'()-]{1,80}$/.test(m.brand) ? m.brand : p.siteId;
  return { brand, capabilities };
}

/**
 * Fetch one peer's manifest and build its registry entry. Never throws.
 * @param {Peer} p
 * @param {(url: string, init?: any) => Promise<any>} fetchFn
 * @returns {Promise<RegistryEntry>}
 */
export async function checkPeer(p, fetchFn) {
  const base = { siteId: p.siteId, origin: p.origin, networkUrl: p.networkUrl, brand: "", capabilities: /** @type {string[]} */ ([]), lastCheckedAt: Clock.iso() };
  const started = Date.now();
  try {
    const controller = typeof AbortController === "undefined" ? null : new AbortController();
    const timer = controller ? setTimeout(() => controller.abort(), FETCH_MS) : null;
    let res;
    try { res = await fetchFn(`${p.origin}/agent-manifest.json`, { signal: controller ? controller.signal : undefined, credentials: "omit", cache: "no-store" }); }
    finally { if (timer) clearTimeout(timer); }
    if (!res || !res.ok) return { ...base, status: "unreachable", reason: `the manifest answered HTTP ${res ? res.status : "none"}` };
    const parsed = parseManifest(p, await res.text());
    if ("error" in parsed) return { ...base, status: "unreachable", reason: parsed.error };
    const slow = Date.now() - started > 3000;
    return { ...base, brand: parsed.brand, capabilities: parsed.capabilities, status: slow ? "slow" : "reachable" };
  } catch (error) {
    const reason = error && /** @type {any} */ (error).name === "AbortError" ? `no answer within ${FETCH_MS / 1000} s` : "the request failed (network error, CORS or the site is not deployed)";
    return { ...base, status: "unreachable", reason };
  }
}
