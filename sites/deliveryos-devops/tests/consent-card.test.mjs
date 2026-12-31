// The consent card shows a plain sentence for an evidence request, and anything else unchanged (decision UI-1).
import test from "node:test";
import assert from "node:assert/strict";
import { AssistantMount } from "../site.js";

const card = (requestText) => ({ kind: "network", peerLabel: "DeliveryOS Testing", peerOrigin: "deliveryos-testing.pages.dev", requestText });

test("UI-1 an evidence request shows its summary sentence, not JSON, within the card's 140 characters", () => {
  const request = JSON.stringify({ summary: "Testing: evidence for incident INC-0007, failing stage post_deploy_verification. Simulated data.", contractVersion: "1.0.0", messageType: "request" });
  const info = card(request);
  const shown = AssistantMount.readableConsent(info);
  assert.equal(shown.requestText, "Testing: evidence for incident INC-0007, failing stage post_deploy_verification. Simulated data. Sent with record IDs.");
  assert.ok(shown.requestText.length <= 140);
  assert.equal(shown.peerLabel, info.peerLabel);
  assert.equal(shown.peerOrigin, info.peerOrigin);
  assert.equal(info.requestText, request, "the runtime's own information is not changed");
});

test("UI-1 plain text, other JSON and a missing request are shown unchanged", () => {
  for (const text of ["Please ask your partner site for help.", "{\"summary\":\"not an evidence request\"}", "{broken", "null", undefined]) {
    assert.equal(AssistantMount.readableConsent(card(text)).requestText, text);
  }
});
