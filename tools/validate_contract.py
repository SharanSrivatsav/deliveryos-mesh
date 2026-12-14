"""Dev-only conformance check for specs/evidence-contract.schema.json.

This is NOT part of any site. Nothing under sites/ imports it. It uses the independent
`jsonschema` package (install for yourself with: python -m pip install --user jsonschema) so the
contract is checked by an implementation other than the one we write for the browser.
It is the one Python tool in tools/. The other tools are zero-dependency Node scripts
(see .kiro/steering/coding-conventions.md); this one exists only because no other validator
is available offline, and it is recorded as an exception in docs/decisions.md when that file exists.

Checks, in order:
  1. The schema is valid against the JSON Schema draft 2020-12 meta-schema.
  2. Every $ref resolves, every `required` name is a declared property, and only the documented
     27-keyword subset is used (the browser validator implements exactly that subset).
  3. Every example tagged in specs/evidence-contract.md behaves as tagged. An invalid example must
     fail on exactly its tagged keyword and nothing else.
  4. Single-defect mutations of the valid examples are rejected, each for the intended keyword,
     and a set of control variants is accepted.

Exit code 0 only when every check passes. Run from the repository root:
  python tools/validate_contract.py
"""
import copy
import json
import re
import sys
from datetime import datetime, timezone
from importlib.metadata import version
from pathlib import Path

from jsonschema import Draft202012Validator
from jsonschema.exceptions import SchemaError
from jsonschema.validators import validator_for

ROOT = Path(__file__).resolve().parent.parent
SCHEMA_PATH = ROOT / "specs" / "evidence-contract.schema.json"
DOC_PATH = ROOT / "specs" / "evidence-contract.md"

SUPPORTED = {
    "$schema", "$id", "$defs", "$ref", "title", "description", "type", "const", "enum", "pattern",
    "minLength", "maxLength", "minimum", "maximum", "minItems", "maxItems", "uniqueItems", "items",
    "properties", "required", "additionalProperties", "oneOf", "allOf", "if", "then", "else", "contains",
}
EXAMPLE_FENCE = re.compile(r"```json example=(\S+) expect=(\S+)([^\n]*)\n(.*?)```", re.S)

failures = []


def say(line=""):
    print(line)


def fail(message):
    failures.append(message)
    say(f"  FAIL: {message}")


def describe(error):
    path = "/" + "/".join(str(p) for p in error.absolute_path)
    text = error.message.replace("\n", " ")
    return f"{error.validator}@{path}: {text[:100]}"


def walk(node, where, used, refs, problems):
    """Collect keywords and refs, and flag required names that are not declared properties."""
    if not isinstance(node, dict):
        return
    for key, value in node.items():
        used.add(key)
        if key not in SUPPORTED:
            problems.append(f"keyword outside the documented subset: {key} at {where}")
        if key == "$ref":
            refs.append((value, where))
        if key in ("properties", "$defs"):
            for name, sub in value.items():
                walk(sub, f"{where}/{key}/{name}", used, refs, problems)
        elif key in ("allOf", "oneOf"):
            for index, sub in enumerate(value):
                walk(sub, f"{where}/{key}/{index}", used, refs, problems)
        elif key in ("items", "if", "then", "else", "contains", "additionalProperties"):
            walk(value, f"{where}/{key}", used, refs, problems)
    if node.get("additionalProperties") is False and "required" in node and "properties" in node:
        for name in node["required"]:
            if name not in node["properties"]:
                problems.append(f"required name not in properties: {name} at {where}")


def setp(data, path, value):
    """Set a dotted path such as findings.1.evidenceRefs."""
    parts = path.split(".")
    for part in parts[:-1]:
        data = data[int(part)] if isinstance(data, list) else data[part]
    last = parts[-1]
    if isinstance(data, list):
        data[int(last)] = value
    else:
        data[last] = value


def delp(data, path):
    parts = path.split(".")
    for part in parts[:-1]:
        data = data[int(part)] if isinstance(data, list) else data[part]
    del data[parts[-1]]


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    schema = json.loads(SCHEMA_PATH.read_text(encoding="utf-8"))
    say("evidence contract check")
    say(f"python {sys.version.split()[0]}   jsonschema {version('jsonschema')}   referencing {version('referencing')}")
    say(f"utc {datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')}")
    say(f"schema {SCHEMA_PATH.relative_to(ROOT)}   $id {schema['$id']}")
    say()

    # 1. Meta-schema ------------------------------------------------------------------------
    say("1. meta-schema (draft 2020-12)")
    dialect = validator_for(schema)
    say(f"  $schema {schema['$schema']} selects {dialect.__name__}")
    if dialect is not Draft202012Validator:
        fail("the $schema value does not select Draft202012Validator")
    try:
        Draft202012Validator.check_schema(schema)
        say("  check_schema: PASS (the schema is valid against the 2020-12 meta-schema)")
    except SchemaError as error:
        fail(f"check_schema rejected the schema: {error.message[:200]}")

    # 2. Lint --------------------------------------------------------------------------------
    say()
    say("2. structure")
    used, refs, problems = set(), [], []
    walk(schema, "#", used, refs, problems)
    for ref, where in refs:
        name = ref[len("#/$defs/"):] if ref.startswith("#/$defs/") else None
        if name is None or name not in schema["$defs"]:
            problems.append(f"unresolved $ref {ref} at {where}")
    say(f"  {len(refs)} $refs, {len(schema['$defs'])} $defs, {len(used & SUPPORTED)} of {len(SUPPORTED)} documented keywords used")
    for problem in problems:
        fail(problem)
    if not problems:
        say("  no problems")

    root_validator = Draft202012Validator(schema)

    def definition(name):
        return Draft202012Validator({"$schema": schema["$schema"], "$ref": f"#/$defs/{name}", "$defs": schema["$defs"]})

    validators = {"request": definition("request"), "response": definition("response")}

    # 3. Tagged examples ---------------------------------------------------------------------
    say()
    say("3. tagged examples in specs/evidence-contract.md")
    text = DOC_PATH.read_text(encoding="utf-8")
    examples = {}
    tagged_valid = tagged_invalid = ok_count = 0
    for match in EXAMPLE_FENCE.finditer(text):
        example_id, expect, rest, body = match.groups()
        keyword = (re.search(r"keyword=(\S+)", rest) or [None, None])[1]
        data = json.loads(body)
        examples[example_id] = data
        kind = "request" if data["messageType"] == "request" else "response"
        errors = list(validators[kind].iter_errors(data))
        root_errors = list(root_validator.iter_errors(data))
        if expect == "valid":
            tagged_valid += 1
            ok = not errors and not root_errors
        else:
            tagged_invalid += 1
            ok = bool(errors) and bool(root_errors) and {e.validator for e in errors} == {keyword}
        ok_count += 1 if ok else 0
        shown = "; ".join(describe(e) for e in errors[:2]) if errors else "no errors"
        say(f"  {example_id:<3} expect={expect:<7} {'AS-EXPECTED' if ok else 'UNEXPECTED '} ({kind}) {shown}")
        if not ok:
            fail(f"example {example_id} did not behave as tagged ({expect}, keyword={keyword})")
    say(f"  {len(examples)} examples: {tagged_valid} tagged valid, {tagged_invalid} tagged invalid, {ok_count} as expected")

    # 4. Mutations and controls --------------------------------------------------------------
    say()
    say("4. single-defect mutations (each must be rejected for the intended keyword)")
    rec_ref = {"siteId": "deliveryos-repo", "entityType": "commit", "entityId": "9f8e7d6"}
    mutations = [
        ("status failed but findings present", "response", "V2", lambda d: setp(d, "status", "failed"), "maxItems"),
        ("status success but errors present", "response", "V2", lambda d: setp(d, "errors", [{"code": "internal_error", "message": "x", "retryable": False}]), "maxItems"),
        ("truncated true but status success", "response", "V3", lambda d: setp(d, "status", "success"), "const"),
        ("truncated true but no truncated limitation", "response", "V3", lambda d: setp(d, "limitations", [x for x in d["limitations"] if x["code"] != "truncated"]), "contains"),
        ("truncated false but fields listed", "response", "V2", lambda d: setp(d, "truncation.fields", [{"path": "/findings", "omittedCount": 1}]), "maxItems"),
        ("status partial with no limitation", "response", "V3", lambda d: (setp(d, "limitations", []), setp(d, "truncation", {"truncated": False, "fields": []})), "minItems"),
        ("AGENT_FINDING with no evidenceRefs", "response", "V2", lambda d: setp(d, "findings.1.evidenceRefs", []), "minItems"),
        ("VERIFIED_FACT with evidenceType none", "response", "V2", lambda d: setp(d, "findings.0.evidenceType", "none"), None),
        ("ASSUMPTION with high confidence", "response", "V3", lambda d: setp(d, "findings.3.confidence", "high"), "enum"),
        ("ASSUMPTION with no basis", "response", "V3", lambda d: delp(d, "findings.3.basis"), "required"),
        ("likely_cause labelled VERIFIED_FACT", "response", "V3", lambda d: setp(d, "findings.1.label", "VERIFIED_FACT"), "const"),
        ("evidenceType none with refs", "response", "V3", lambda d: setp(d, "findings.3.evidenceRefs", [rec_ref]), "maxItems"),
        ("rollback not marked consequential", "response", "V2", lambda d: setp(d, "recommendations.0.action", "rollback"), "const"),
        ("investigate marked consequential", "response", "V2", lambda d: setp(d, "recommendations.0.consequential", True), "const"),
        ("advisoryOnly false", "response", "V2", lambda d: setp(d, "recommendations.0.advisoryOnly", False), "const"),
        ("recommendation with a command field", "response", "V2", lambda d: setp(d, "recommendations.0.command", "rollback.sh"), "additionalProperties"),
        ("recommendation citing no finding", "response", "V2", lambda d: setp(d, "recommendations.0.basedOnFindingIds", []), "minItems"),
        ("synthesized response with status success", "response", "V4", lambda d: (setp(d, "status", "success"), setp(d, "errors", [])), "enum"),
        ("status timeout without a timeout error", "response", "V4", lambda d: setp(d, "status", "timeout"), "contains"),
        ("contractVersion 1.0.1", "response", "V2", lambda d: setp(d, "contractVersion", "1.0.1"), "const"),
        ("simulated false", "response", "V2", lambda d: setp(d, "simulated", False), "const"),
        ("statement with trailing newline", "response", "V2", lambda d: setp(d, "findings.0.statement", "A claim.\n"), "pattern"),
        ("statement with backtick", "response", "V2", lambda d: setp(d, "findings.0.statement", "Run `rollback` now."), "pattern"),
        ("statement with a tab", "response", "V2", lambda d: setp(d, "findings.0.statement", "A\tclaim."), "pattern"),
        ("requestId with trailing newline", "response", "V2", lambda d: setp(d, "requestId", d["requestId"] + "\n"), "pattern"),
        ("incidentId with trailing newline", "response", "V2", lambda d: setp(d, "incidentId", d["incidentId"] + "\n"), "pattern"),
        ("agent name with trailing newline", "response", "V2", lambda d: setp(d, "responder.agent", "quality_analyst\n"), "pattern"),
        ("timestamp with trailing newline", "response", "V2", lambda d: setp(d, "timestamp", d["timestamp"] + "\n"), "pattern"),
        ("entityId with trailing newline", "response", "V2", lambda d: setp(d, "findings.0.evidenceRefs.0.entityId", "TRUN-0291\n"), "pattern"),
        ("commit id with trailing newline", "request", "V1", lambda d: setp(d, "input.commitIds", ["9f8e7d6\n"]), "pattern"),
        ("capability with trailing newline", "request", "V1", lambda d: setp(d, "capability", "testing.analyze_failures\n"), "pattern"),
        ("truncation path with trailing newline", "response", "V3", lambda d: setp(d, "truncation.fields.0.path", "/findings\n"), "pattern"),
        ("responder is devops", "response", "V2", lambda d: setp(d, "responder.siteId", "deliveryos-devops"), "enum"),
        ("durationMs 120001", "response", "V2", lambda d: setp(d, "durationMs", 120001), "maximum"),
        ("timestamp without Z", "response", "V2", lambda d: setp(d, "timestamp", "2026-12-20T09:14:04.031"), "pattern"),
        ("21 findings", "response", "V2", lambda d: setp(d, "findings", d["findings"] * 7), "maxItems"),
        ("response typed as a request", "response", "V2", lambda d: setp(d, "messageType", "request"), "const"),
        ("request sender is a peer", "request", "V1", lambda d: setp(d, "sender.siteId", "deliveryos-testing"), "const"),
        ("request summary 141 chars", "request", "V1", lambda d: setp(d, "summary", "x" * 141), "maxLength"),
        ("request capability in devops namespace", "request", "V1", lambda d: setp(d, "capability", "devops.rollback"), "pattern"),
        ("request input has unknown field", "request", "V1", lambda d: setp(d, "input.command", "rollback"), "additionalProperties"),
        ("request id has markup characters", "request", "V1", lambda d: setp(d, "input.deploymentId", "DEP-1<script>"), "pattern"),
        ("request duplicate testRunIds", "request", "V1", lambda d: setp(d, "input.testRunIds", ["TRUN-1", "TRUN-1"]), "uniqueItems"),
        ("request simulated false", "request", "V1", lambda d: setp(d, "simulated", False), "const"),
        ("request missing incidentId", "request", "V1", lambda d: delp(d, "incidentId"), "required"),
    ]
    rejected = 0
    for name, kind, base, op, keyword in mutations:
        data = copy.deepcopy(examples[base])
        op(data)
        errors = list(validators[kind].iter_errors(data))
        kinds = {e.validator for e in errors}
        good = bool(errors) and (keyword is None or keyword in kinds)
        rejected += 1 if good else 0
        flag = "REJECTED" if good else ("WRONG-KEYWORD" if errors else "ACCEPTED (BUG)")
        say(f"  {flag:<14} {name:<46} {','.join(sorted(kinds)) or '-'}")
        if not good:
            fail(f"mutation not rejected for the intended reason: {name} (wanted {keyword}, got {sorted(kinds)})")
    say(f"  {rejected} of {len(mutations)} mutations rejected as intended")

    say()
    say("5. control variants (each must be ACCEPTED, so the schema is not simply rejecting everything)")
    controls = [
        ("rollback marked consequential", "response", "V2", lambda d: (setp(d, "recommendations.0.action", "rollback"), setp(d, "recommendations.0.consequential", True))),
        ("ASSUMPTION at medium confidence", "response", "V3", lambda d: setp(d, "findings.3.confidence", "medium")),
        ("request with an empty input object", "request", "V1", lambda d: setp(d, "input", {})),
        ("request with knownFindingIds", "request", "V1", lambda d: setp(d, "context.knownFindingIds", ["fnd_t01"])),
        ("timeout record with a timeout error", "response", "V4", lambda d: (setp(d, "status", "timeout"), setp(d, "errors", [{"code": "timeout", "message": "No answer within the deadline.", "retryable": True}]))),
        ("peer-authored failure", "response", "V4", lambda d: setp(d, "authoredBy", "peer_agent")),
        ("statement with unicode text", "response", "V2", lambda d: setp(d, "findings.0.statement", "Résumé of 3 failures in the checkout suite.")),
    ]
    accepted = 0
    for name, kind, base, op in controls:
        data = copy.deepcopy(examples[base])
        op(data)
        errors = list(validators[kind].iter_errors(data))
        good = not errors
        accepted += 1 if good else 0
        say(f"  {'ACCEPTED' if good else 'REJECTED (BUG)':<14} {name}" + ("" if good else f"   {describe(errors[0])}"))
        if not good:
            fail(f"control variant was rejected: {name}")
    say(f"  {accepted} of {len(controls)} controls accepted")

    say()
    say(f"RESULT: {'PASS' if not failures else 'FAIL'} ({len(failures)} failure(s))")
    for message in failures:
        say(f"  - {message}")
    return 0 if not failures else 1


if __name__ == "__main__":
    sys.exit(main())
