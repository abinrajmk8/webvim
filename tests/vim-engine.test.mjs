import assert from "node:assert/strict";
import test from "node:test";
import { registerHooks } from "node:module";
import { ModeManager } from "../core/modes.ts";

const engineUrl = new URL("../core/vim-engine.ts", import.meta.url);
const engineImports = new Set(["./commands", "./keys", "./keymaps"]);
const hooks = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (context.parentURL === engineUrl.href && engineImports.has(specifier)) {
      return nextResolve(`${specifier}.ts`, context);
    }
    return nextResolve(specifier, context);
  },
});
const { VimEngine } = await import(engineUrl.href);
hooks.deregister();

function stroke(key) {
  return { key, ctrl: false, alt: false, meta: false, shift: false };
}

test("keys without an active editor", () => {
  const engine = new VimEngine(new ModeManager());
  assert.equal(engine.handleKey(stroke("i"), null).consume, false);
  assert.equal(engine.mode, "normal");
});

test("insert mode entry", () => {
  const engine = new VimEngine(new ModeManager());
  const modes = [];
  const editor = { capabilities: new Set(["cursor-presentation"]), setMode: (mode) => modes.push(mode) };
  assert.equal(engine.handleKey(stroke("i"), editor).consume, true);
  assert.equal(engine.mode, "insert");
  assert.deepEqual(modes, ["insert"]);
});

test("insert mode typing", () => {
  const engine = new VimEngine(new ModeManager("insert"));
  assert.equal(engine.handleKey(stroke("d"), { capabilities: new Set() }).consume, false);
});

test("Escape in host editors", () => {
  const engine = new VimEngine(new ModeManager("insert"));
  assert.equal(engine.handleKey(stroke("Escape"), { capabilities: new Set() }).consume, false);
  assert.equal(engine.mode, "normal");
});

test("Escape in editors that own it", () => {
  const engine = new VimEngine(new ModeManager("insert"));
  const editor = { capabilities: new Set(["owns-escape"]) };
  assert.equal(engine.handleKey(stroke("Escape"), editor).consume, true);
  assert.equal(engine.mode, "normal");
  assert.equal(engine.handleKey(stroke("Escape"), editor).consume, false);
});

test("horizontal cursor motions", () => {
  const engine = new VimEngine(new ModeManager());
  const moves = [];
  const editor = { capabilities: new Set(["horizontal-motion"]), moveCursor: (motion) => moves.push(motion) };
  assert.equal(engine.handleKey(stroke("h"), editor).consume, true);
  assert.equal(engine.handleKey(stroke("l"), editor).consume, true);
  assert.deepEqual(moves, ["left", "right"]);
});

test("vertical motion capability gating", () => {
  const engine = new VimEngine(new ModeManager());
  const editor = {
    capabilities: new Set(["horizontal-motion"]),
    moveCursor: () => assert.fail("Unexpected vertical motion"),
  };
  assert.equal(engine.handleKey(stroke("j"), editor).consume, true);
});

test("forward and backward word motions", () => {
  const engine = new VimEngine(new ModeManager());
  const moves = [];
  const editor = { capabilities: new Set(["word-motion"]), moveByWord: (motion) => moves.push(motion) };
  for (const key of ["w", "b"]) {
    assert.equal(engine.handleKey(stroke(key), editor).consume, true);
  }
  assert.deepEqual(moves, ["forward", "backward"]);
});

test("line deletion", () => {
  const engine = new VimEngine(new ModeManager());
  let deletions = 0;
  const editor = { capabilities: new Set(["line-operations"]), deleteCurrentLine: () => { deletions++; } };
  assert.equal(engine.handleKey(stroke("d"), editor).consume, true);
  assert.equal(deletions, 0);
  assert.equal(engine.handleKey(stroke("d"), editor).consume, true);
  assert.equal(deletions, 1);
});

test("shortcut cancellation of pending operators", () => {
  const engine = new VimEngine(new ModeManager());
  const editor = {
    capabilities: new Set(["line-operations"]),
    deleteCurrentLine: () => assert.fail("Unexpected line deletion"),
  };
  engine.handleKey(stroke("d"), editor);
  assert.equal(engine.handleKey({ ...stroke("c"), ctrl: true }, editor).consume, false);
  assert.equal(engine.handleKey(stroke("d"), editor).consume, true);
});

test("normal mode text suppression", () => {
  const engine = new VimEngine(new ModeManager());
  const editor = { capabilities: new Set() };
  assert.equal(engine.handleKey(stroke("x"), editor).consume, true);
  assert.equal(engine.handleKey(stroke("Backspace"), editor).consume, true);
  assert.equal(engine.handleKey(stroke("F2"), editor).consume, false);
});

test("asynchronous line yank", async () => {
  const engine = new VimEngine(new ModeManager());
  const editor = { capabilities: new Set(["line-operations"]), yankCurrentLine: async () => "copied line" };
  assert.equal(engine.handleKey(stroke("y"), editor).consume, true);
  assert.equal(engine.handleKey(stroke("y"), editor).consume, true);
  await Promise.resolve();
  assert.equal(engine.register, "copied line");
});
