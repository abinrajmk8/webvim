import assert from "node:assert/strict";
import test from "node:test";
import { ModeManager } from "../core/modes.ts";

test("initial editor mode", () => {
  assert.equal(new ModeManager().mode, "normal");
  assert.equal(new ModeManager("insert").mode, "insert");
});

test("mode transition notifications", () => {
  const modes = new ModeManager();
  const transitions = [];
  modes.subscribe((next, previous) => transitions.push([next, previous]));
  modes.set("insert");
  modes.set("normal");
  assert.deepEqual(transitions, [["insert", "normal"], ["normal", "insert"]]);
});

test("redundant mode updates", () => {
  const modes = new ModeManager();
  modes.subscribe(() => assert.fail("Unexpected mode notification"));
  modes.set("normal");
});

test("mode listener cleanup", () => {
  const modes = new ModeManager();
  const unsubscribe = modes.subscribe(() => assert.fail("Unexpected mode notification"));
  unsubscribe();
  modes.set("insert");
  assert.equal(modes.mode, "insert");
});
