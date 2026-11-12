import assert from "node:assert/strict";
import test from "node:test";
import { isTextMutatingKey, isUnmodified } from "../core/keys.ts";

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

test("shifted Vim bindings", () => {
  assert.equal(isUnmodified({ ...plainKey, key: "I", shift: true }), true);
  for (const modifier of ["ctrl", "alt", "meta"]) {
    assert.equal(isUnmodified({ ...plainKey, key: "i", [modifier]: true }), false);
  }
});

test("named editing keys", () => {
  for (const key of ["Enter", "Backspace", "Delete", "Tab"]) {
    assert.equal(isTextMutatingKey({ ...plainKey, key }), true, key);
  }
  for (const key of ["Escape", "ArrowLeft", "F2"]) {
    assert.equal(isTextMutatingKey({ ...plainKey, key }), false, key);
  }
});

test("Unicode text input", () => {
  assert.equal(isTextMutatingKey({ ...plainKey, key: "🙂" }), true);
});
