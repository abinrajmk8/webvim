import assert from "node:assert/strict";
import test from "node:test";
import { inputTypeIsSupported, lineStarts, TextControlAdapter } from "../adapters/dom-text-adapter.ts";

test("empty buffer line starts", () => {
  assert.deepEqual(lineStarts(""), [0]);
});
