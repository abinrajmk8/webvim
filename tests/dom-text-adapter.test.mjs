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

function textarea(t, value, start, end = start) {
  class Textarea extends EventTarget {
    style = { getPropertyValue: () => "", getPropertyPriority: () => "" };
    value = value;
    selectionStart = start;
    selectionEnd = end;

    setSelectionRange(start, end) {
      this.selectionStart = start;
      this.selectionEnd = end;
    }

    setRangeText(replacement, start, end, selectionMode) {
      this.value = this.value.slice(0, start) + replacement + this.value.slice(end);
      assert.equal(selectionMode, "start");
      this.setSelectionRange(start, start);
    }
  }

  globalThis.HTMLTextAreaElement = Textarea;
  globalThis.InputEvent = Event;
  t.after(() => {
    delete globalThis.HTMLTextAreaElement;
    delete globalThis.InputEvent;
  });
  return new Textarea();
}

function assertCaret(root, position) {
  assert.equal(root.selectionStart, position);
  assert.equal(root.selectionEnd, position);
}

test("textarea-only capabilities", (t) => {
  const root = textarea(t, "", 0);
  const adapter = new TextControlAdapter(root);
  assert.ok(adapter.capabilities.has("vertical-motion"));
  assert.ok(adapter.capabilities.has("line-operations"));
  assert.equal(new TextControlAdapter({ style: root.style }).capabilities.has("line-operations"), false);
});

test("leftward selection collapse", (t) => {
  const root = textarea(t, "abcd", 1, 3);
  new TextControlAdapter(root).moveCursor("left");
  assertCaret(root, 1);
});

test("rightward selection collapse", (t) => {
  const root = textarea(t, "abcd", 1, 3);
  new TextControlAdapter(root).moveCursor("right");
  assertCaret(root, 3);
});

test("horizontal buffer limits", (t) => {
  const root = textarea(t, "ab", 0);
  const adapter = new TextControlAdapter(root);
  adapter.moveCursor("left");
  assertCaret(root, 0);
  root.setSelectionRange(2, 2);
  adapter.moveCursor("right");
  assertCaret(root, 2);
});

test("vertical preferred column", (t) => {
  const root = textarea(t, "abcd\nx\n1234", 3);
  const adapter = new TextControlAdapter(root);
  adapter.moveCursor("down");
  assertCaret(root, 6);
  adapter.moveCursor("down");
  assertCaret(root, 10);
});

test("vertical buffer limits", (t) => {
  const root = textarea(t, "abc", 1);
  const adapter = new TextControlAdapter(root);
  adapter.moveCursor("up");
  adapter.moveCursor("down");
  assertCaret(root, 1);
});

test("horizontal motion clearing the preferred column", (t) => {
  const root = textarea(t, "abcd\nx\n1234", 3);
  const adapter = new TextControlAdapter(root);
  adapter.moveCursor("down");
  adapter.moveCursor("left");
  adapter.moveCursor("down");
  assertCaret(root, 7);
});

test("forward word motion across punctuation", (t) => {
  const root = textarea(t, "one, two", 1);
  new TextControlAdapter(root).moveByWord("forward");
  assertCaret(root, 5);
});

test("backward word motion across punctuation", (t) => {
  const root = textarea(t, "one, two", 5);
  new TextControlAdapter(root).moveByWord("backward");
  assertCaret(root, 0);
});

test("underscore within a word", (t) => {
  const root = textarea(t, "one_two three", 0);
  new TextControlAdapter(root).moveByWord("forward");
  assertCaret(root, 8);
});

test("line yank preserving text and selection", (t) => {
  const root = textarea(t, "one\ntwo\nthree", 5);
  assert.equal(new TextControlAdapter(root).yankCurrentLine(), "two");
  assert.equal(root.value, "one\ntwo\nthree");
  assertCaret(root, 5);
});

test("deleting a middle line", (t) => {
  const root = textarea(t, "one\ntwo\nthree", 5);
  const events = [];
  root.addEventListener("input", (event) => events.push([event.type, event.bubbles]));
  assert.equal(new TextControlAdapter(root).deleteCurrentLine(), "two");
  assert.equal(root.value, "one\nthree");
  assertCaret(root, 4);
  assert.deepEqual(events, [["input", true]]);
});

test("deleting the final line", (t) => {
  const root = textarea(t, "one\ntwo", 5);
  assert.equal(new TextControlAdapter(root).deleteCurrentLine(), "two");
  assert.equal(root.value, "one");
  assertCaret(root, 3);
});
