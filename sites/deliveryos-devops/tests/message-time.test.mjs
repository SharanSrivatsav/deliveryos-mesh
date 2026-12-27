// The longer per-message time limit (decision XS-D7). The browser check (tests/e2e/devops-e2e.mjs --slow)
// proves it against the real runtime; these tests pin what the wrapper may and may not touch.
import { test } from "node:test";
import assert from "node:assert/strict";
import { AssistantMount } from "../site.js";

/** A stand-in engine whose _makeCtx records what it was given. */
function fakeEngine() {
  return { calls: [], _makeCtx(options) { this.calls.push(options); return { composition: options.composition }; } };
}

test("XS-D7 the top agent of a message gets 180 seconds, a finite limit", () => {
  const engine = fakeEngine();
  assert.equal(AssistantMount.extendMessageTime(engine), true);
  const composition = { deadline: 1_000 + 90_000 };
  const context = engine._makeCtx({ isTop: true, composition });
  assert.equal(composition.deadline, 1_000 + 180_000);
  assert.equal(context.composition, composition, "the runtime's own method still builds the context");
  assert.equal(engine.calls.length, 1);
});

test("XS-D7 a partner's context and a second context of the same message add no time", () => {
  const engine = fakeEngine();
  AssistantMount.extendMessageTime(engine);
  const composition = { deadline: 90_000 };
  engine._makeCtx({ composition });
  assert.equal(composition.deadline, 90_000);
  engine._makeCtx({ isTop: true, composition });
  engine._makeCtx({ isTop: true, composition });
  assert.equal(composition.deadline, 180_000);
});

test("XS-D7 without the runtime's method the default limit stays and nothing breaks", () => {
  const warn = console.warn;
  console.warn = () => {};
  try {
    const engine = {};
    assert.equal(AssistantMount.extendMessageTime(engine), false);
    assert.equal(engine._makeCtx, undefined);
  } finally {
    console.warn = warn;
  }
});
