// copied from shared/ids.js sha256:ff161bc94f74e112c95e2985c6f63aedecb0804a3b738f62a57b64816ed8316b by tools/sync-shared.mjs. Do not edit; edit the source.
// @ts-check
// Runtime id minting. Seed ids are fixed by hand instead (docs/data-model.md section 2).

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";

/** Mints ids from crypto.getRandomValues. */
export class Ids {
  /**
   * Mint an id such as req_7Kd93mXa2Q.
   * @param {string} prefix without the underscore, for example "req"
   * @param {number} [length] number of random characters, 8 to 32 for contract ids
   * @returns {string}
   */
  static mint(prefix, length = 10) {
    const bytes = new Uint8Array(length);
    crypto.getRandomValues(bytes);
    let out = "";
    for (const b of bytes) {
      out += ALPHABET[b % ALPHABET.length];
    }
    return `${prefix}_${out}`;
  }
}
