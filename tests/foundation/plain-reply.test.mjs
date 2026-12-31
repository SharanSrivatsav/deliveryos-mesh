// The chat reply filter (decision UI-2).
import test from "node:test";
import assert from "node:assert/strict";
import { plainReply, showPlainReplies } from "../../shared/plain-reply.js";

test("UI-2 JSON is removed, fenced or not, and the sentences stay", () => {
  const reply = "Two tests failed.\n\n```json\n{\"status\": \"succeeded\", \"result\": {\"note\": \"a } brace\"}}\n```\n\nRun {\"runId\": \"TR-LED-0412\"} is the post-deploy run. [{\"id\": 1}]";
  assert.equal(plainReply(reply), "Two tests failed.\n\nRun  is the post-deploy run.");
});

test("UI-2 ordinary text, links, lists and other braces are unchanged", () => {
  for (const text of ["PR-LED-87 is the likely cause.", "See [the run](https://example.invalid/r) and file {name}.", "- TSK-LED-114 is done\n- a [1] footnote", "{ not json", ""]) {
    assert.equal(plainReply(text), text);
  }
});

test("UI-2 finding ids go and contract labels become words", () => {
  assert.equal(plainReply("`fnd_t01` (VERIFIED_FACT): 2 of 8 test cases failed."), "Verified fact: 2 of 8 test cases failed.");
  assert.equal(plainReply("- `fnd_r02` (AGENT_FINDING / `likely_cause`): PR-LED-87 changed the files."), "- Finding / likely cause: PR-LED-87 changed the files.");
  assert.equal(plainReply("Based on the repository analysis (fnd_r02), PR-LED-87 is the cause (deliveryos-repo/fnd_r02)."), "Based on the repository analysis, PR-LED-87 is the cause.");
  assert.equal(plainReply("Both are recorded (fnd_r01, fnd_r02) and main() is unchanged (fnd_t01-t03)."), "Both are recorded and main() is unchanged.");
});

test("UI-2 a reply that was only code says so instead of showing nothing", () => {
  assert.equal(plainReply("```json\n{\"a\": 1}\n```"), "I couldn't put that answer into words. Please ask again.");
});

test("UI-2 the engine's final answer goes through the filter, and other results are untouched", async () => {
  const engine = { runTurn: async (text) => ({ text: `${text} {"a":1}`, turnId: "t" }) };
  assert.equal(showPlainReplies(engine), true);
  assert.deepEqual(await engine.runTurn("Done."), { text: "Done.", turnId: "t" });
  assert.equal(showPlainReplies({}), false);
});
