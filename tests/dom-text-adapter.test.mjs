import assert from "node:assert/strict";
import test from "node:test";
import { inputTypeIsSupported, lineStarts, TextControlAdapter } from "../adapters/dom-text-adapter.ts";

test("empty buffer line starts", () => {
  assert.deepEqual(lineStarts(""), [0]);
});

test("consecutive blank line offsets", () => {
  assert.deepEqual(lineStarts("a\n\nb"), [0, 2, 3]);
});

test("trailing newline offsets", () => {
  assert.deepEqual(lineStarts("ab\n"), [0, 3]);
});

test("CRLF line offsets", () => {
  assert.deepEqual(lineStarts("a\r\nb"), [0, 3]);
});

test("supported input types", () => {
  for (const type of ["TEXT", "search", "email", "url", "tel"]) {
    assert.equal(inputTypeIsSupported({ type }), true, type);
  }
});

test("unsupported input types", () => {
  for (const type of ["password", "number", "checkbox", "date"]) {
    assert.equal(inputTypeIsSupported({ type }), false, type);
  }
});
