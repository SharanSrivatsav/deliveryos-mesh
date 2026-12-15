// copied from shared/contract/keywords.js sha256:b8890b9e4f888ece34a178be93330c179a9ad5b31908ecea85f952ff47d72c56 by tools/sync-shared.mjs. Do not edit; edit the source.
// @ts-check
// A small JSON Schema evaluator for exactly the keywords the contract uses (decision D-10).
// An unknown keyword throws when a schema is first used, so a schema change is never ignored.

const ANNOTATIONS = new Set(["$schema", "$id", "title", "description", "$defs"]);
const KNOWN = new Set([
  ...ANNOTATIONS, "$ref", "oneOf", "allOf", "if", "then", "else", "const", "enum", "type", "pattern",
  "additionalProperties", "required", "properties", "items", "minItems", "maxItems", "minLength",
  "maxLength", "minimum", "maximum", "uniqueItems", "contains",
]);

/** @typedef {{path: string, keyword: string, message: string}} Failure */

/** Throw if the schema holds a keyword this evaluator does not implement.
 * @param {any} node @param {string} where */
export function assertSupported(node, where = "#") {
  if (Array.isArray(node)) {
    node.forEach((item, i) => assertSupported(item, `${where}[${i}]`));
    return;
  }
  if (node === null || typeof node !== "object") {
    return;
  }
  for (const [key, value] of Object.entries(node)) {
    if (where.endsWith("properties") || where.endsWith("$defs")) {
      assertSupported(value, `${where}.${key}`);
      continue;
    }
    if (!KNOWN.has(key)) {
      throw new Error(`Unsupported schema keyword "${key}" at ${where}`);
    }
    assertSupported(value, `${where}.${key}`);
  }
}

/** JSON type name. @param {any} v @returns {string} */
function typeOf(v) {
  if (v === null) return "null";
  if (Array.isArray(v)) return "array";
  if (Number.isInteger(v)) return "integer";
  return typeof v;
}

/** Deep equality for const and enum. @param {any} a @param {any} b @returns {boolean} */
function same(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

/** Compiles and caches regular expressions. Patterns carry no flags. */
const REGEX_CACHE = new Map();
/** @param {string} source @returns {RegExp} */
function regex(source) {
  let re = REGEX_CACHE.get(source);
  if (!re) {
    re = new RegExp(source);
    REGEX_CACHE.set(source, re);
  }
  return re;
}

/** Evaluates data against a schema document. */
export class Evaluator {
  /** @param {any} root the whole schema, so $ref can resolve against it */
  constructor(root) {
    assertSupported(root);
    this.root = root;
  }

  /** @param {string} ref @returns {any} */
  resolve(ref) {
    if (!ref.startsWith("#/")) {
      throw new Error(`Unsupported $ref "${ref}"`);
    }
    let node = this.root;
    for (const part of ref.slice(2).split("/")) {
      node = node[part];
      if (node === undefined) {
        throw new Error(`Unresolved $ref "${ref}"`);
      }
    }
    return node;
  }

  /**
   * Check data. Returns the first failure, or null when the data conforms.
   * @param {any} schema @param {any} data @param {string} [path]
   * @returns {Failure | null}
   */
  check(schema, data, path = "") {
    if (schema.$ref !== undefined) {
      const failure = this.check(this.resolve(schema.$ref), data, path);
      if (failure) return failure;
    }
    const here = path === "" ? "/" : path;
    const fail = (/** @type {string} */ keyword, /** @type {string} */ message) => ({ path: here, keyword, message });
    if (schema.type !== undefined && typeOf(data) !== schema.type && !(schema.type === "number" && typeOf(data) === "integer")) {
      return fail("type", `expected ${schema.type}, got ${typeOf(data)}`);
    }
    if (schema.const !== undefined && !same(schema.const, data)) return fail("const", `must equal ${JSON.stringify(schema.const)}`);
    if (schema.enum !== undefined && !schema.enum.some((/** @type {any} */ e) => same(e, data))) return fail("enum", "is not one of the allowed values");
    if (typeof data === "string") {
      if (schema.pattern !== undefined && !regex(schema.pattern).test(data)) return fail("pattern", "does not match the required pattern");
      if (schema.minLength !== undefined && data.length < schema.minLength) return fail("minLength", `shorter than ${schema.minLength}`);
      if (schema.maxLength !== undefined && data.length > schema.maxLength) return fail("maxLength", `longer than ${schema.maxLength}`);
    }
    if (typeof data === "number") {
      if (schema.minimum !== undefined && data < schema.minimum) return fail("minimum", `below ${schema.minimum}`);
      if (schema.maximum !== undefined && data > schema.maximum) return fail("maximum", `above ${schema.maximum}`);
    }
    if (Array.isArray(data)) {
      const failure = this.checkArray(schema, data, path);
      if (failure) return failure;
    } else if (data !== null && typeof data === "object") {
      const failure = this.checkObject(schema, data, path);
      if (failure) return failure;
    }
    return this.checkCombinators(schema, data, path);
  }

  /** @param {any} schema @param {any[]} data @param {string} path @returns {Failure | null} */
  checkArray(schema, data, path) {
    const here = path === "" ? "/" : path;
    if (schema.minItems !== undefined && data.length < schema.minItems) return { path: here, keyword: "minItems", message: `fewer than ${schema.minItems} items` };
    if (schema.maxItems !== undefined && data.length > schema.maxItems) return { path: here, keyword: "maxItems", message: `more than ${schema.maxItems} items` };
    if (schema.uniqueItems === true && new Set(data.map((d) => JSON.stringify(d))).size !== data.length) return { path: here, keyword: "uniqueItems", message: "items are not unique" };
    if (schema.items !== undefined) {
      for (let i = 0; i < data.length; i += 1) {
        const failure = this.check(schema.items, data[i], `${path}/${i}`);
        if (failure) return failure;
      }
    }
    if (schema.contains !== undefined && !data.some((d, i) => this.check(schema.contains, d, `${path}/${i}`) === null)) {
      return { path: here, keyword: "contains", message: "no item matches the required shape" };
    }
    return null;
  }

  /** @param {any} schema @param {Record<string, any>} data @param {string} path @returns {Failure | null} */
  checkObject(schema, data, path) {
    for (const name of schema.required || []) {
      if (!Object.hasOwn(data, name)) return { path: `${path}/${name}`, keyword: "required", message: "is required" };
    }
    if (schema.additionalProperties === false) {
      for (const name of Object.keys(data)) {
        if (!Object.hasOwn(schema.properties || {}, name)) return { path: `${path}/${name}`, keyword: "additionalProperties", message: "is not an allowed field" };
      }
    }
    for (const [name, sub] of Object.entries(schema.properties || {})) {
      if (Object.hasOwn(data, name)) {
        const failure = this.check(sub, data[name], `${path}/${name}`);
        if (failure) return failure;
      }
    }
    return null;
  }

  /** @param {any} schema @param {any} data @param {string} path @returns {Failure | null} */
  checkCombinators(schema, data, path) {
    const here = path === "" ? "/" : path;
    for (const sub of schema.allOf || []) {
      const failure = this.check(sub, data, path);
      if (failure) return failure;
    }
    if (schema.if !== undefined) {
      const matched = this.check(schema.if, data, path) === null;
      if (matched && schema.then !== undefined) {
        const failure = this.check(schema.then, data, path);
        if (failure) return failure;
      } else if (!matched && schema.else !== undefined) {
        const failure = this.check(schema.else, data, path);
        if (failure) return failure;
      }
    }
    if (schema.oneOf !== undefined) {
      const failures = schema.oneOf.map((/** @type {any} */ sub) => this.check(sub, data, path));
      const passes = failures.filter((/** @type {any} */ f) => f === null).length;
      if (passes === 0) {
        // Report the branch the data claims to be, so the reason is useful.
        const claimed = data && data.messageType;
        const index = schema.oneOf.findIndex((/** @type {any} */ sub) => {
          const def = sub.$ref ? this.resolve(sub.$ref) : sub;
          return def.properties && def.properties.messageType && def.properties.messageType.const === claimed;
        });
        return failures[index >= 0 ? index : 0];
      }
      if (passes > 1) return { path: here, keyword: "oneOf", message: "matches more than one shape" };
    }
    return null;
  }
}
