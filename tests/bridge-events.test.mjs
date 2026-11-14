import assert from "node:assert/strict";
import test from "node:test";
import { EDITOR_BRIDGE_EVENT, sendEditorBridgeRequest } from "../core/bridge-events.ts";

test("editor bridge request payload", () => {
  const target = new EventTarget();
  const request = { adapterId: "example", operation: "move", motion: "left" };
  let received;
  target.addEventListener(EDITOR_BRIDGE_EVENT, (event) => { received = event; });
  assert.equal(sendEditorBridgeRequest(target, request), false);
  assert.deepEqual(JSON.parse(received.detail), request);
  assert.equal(received.bubbles, true);
  assert.equal(received.composed, true);
});

test("editor bridge acknowledgment", () => {
  const target = new EventTarget();
  target.addEventListener(EDITOR_BRIDGE_EVENT, (event) => event.preventDefault());
  assert.equal(sendEditorBridgeRequest(target, { adapterId: "example", operation: "probe" }), true);
});
