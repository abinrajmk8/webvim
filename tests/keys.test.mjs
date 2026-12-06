import assert from "node:assert/strict";
import test from "node:test";
import { isTextMutatingKey } from "../core/keys.ts";

const plainKey = { ctrl: false, alt: false, meta: false, shift: false };

test("treats AltGr printable input as text in normal mode", () => {
  assert.equal(
    isTextMutatingKey({ ...plainKey, key: "€", ctrl: true, alt: true }),
    true,
  );
});

test("keeps Ctrl and Meta shortcuts available in normal mode", () => {
  assert.equal(
    isTextMutatingKey({ ...plainKey, key: "Enter", ctrl: true }),
    false,
  );
  assert.equal(
    isTextMutatingKey({ ...plainKey, key: "v", meta: true }),
    false,
  );
});
