// @ts-check
// The only list of error and limitation codes. Source: specs/evidence-contract.md section 3.6.
// A test compares these lists with the enums in specs/evidence-contract.schema.json.

/** Codes allowed in errors[].code. */
export const ERROR_CODES = Object.freeze([
  "peer_unreachable", "timeout", "schema_invalid", "policy_denied", "consent_declined",
  "injection_suspected", "identity_mismatch", "unsupported_capability", "input_invalid",
  "budget_exceeded", "data_unavailable", "internal_error",
]);

/** Codes allowed in limitations[].code. */
export const LIMITATION_CODES = Object.freeze([
  "missing_data", "peer_unavailable", "out_of_scope", "stale_data", "truncated",
  "simulated_data", "low_sample_size", "not_verified",
]);

/** The site ids the contract knows (schema $defs/siteId). */
export const SITE_IDS = Object.freeze([
  "deliveryos-devops", "deliveryos-testing", "deliveryos-repo", "deliveryos-tasks",
]);

/** The front agent of each site (docs/architecture.md). */
export const FRONT_AGENTS = Object.freeze({
  "deliveryos-devops": "incident_commander",
  "deliveryos-testing": "quality_analyst",
  "deliveryos-repo": "repository_analyst",
  "deliveryos-tasks": "task_analyst",
});

/**
 * The result every validator and operation returns instead of throwing for bad input.
 * @typedef {{ok: true, value: any} | {ok: false, code: string, reason: string, path: string}} Checked
 */
