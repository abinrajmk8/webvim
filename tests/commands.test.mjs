import assert from "node:assert/strict";
import test from "node:test";
import { CommandParser } from "../core/commands.ts";

test("delete operator", () => {
  const parser = new CommandParser();
  assert.deepEqual(parser.feed("d"), { status: "pending" });
  assert.deepEqual(parser.feed("d"), { status: "command", operator: "delete" });
});

test("yank operator", () => {
  const parser = new CommandParser();
  assert.deepEqual(parser.feed("y"), { status: "pending" });
  assert.deepEqual(parser.feed("y"), { status: "command", operator: "yank" });
});

test("operator replacement", () => {
  const parser = new CommandParser();
  parser.feed("d");
  assert.deepEqual(parser.feed("y"), { status: "pending" });
  assert.deepEqual(parser.feed("y"), { status: "command", operator: "yank" });
});

test("operator cancellation", () => {
  const parser = new CommandParser();
  parser.feed("y");
  assert.deepEqual(parser.feed("h"), { status: "none" });
  assert.deepEqual(parser.feed("y"), { status: "pending" });
});

test("parser reset", () => {
  const parser = new CommandParser();
  parser.feed("d");
  parser.reset();
  assert.deepEqual(parser.feed("d"), { status: "pending" });
});
