import assert from "node:assert/strict";
import test from "node:test";
import { ModeManager } from "../core/modes.ts";

test("initial editor mode", () => {
  assert.equal(new ModeManager().mode, "normal");
  assert.equal(new ModeManager("insert").mode, "insert");
});
