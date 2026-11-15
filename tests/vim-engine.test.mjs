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
