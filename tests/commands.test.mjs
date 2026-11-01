import assert from "node:assert/strict";
import test from "node:test";
import { CommandParser } from "../core/commands.ts";

test("delete operator", () => {
  const parser = new CommandParser();
  assert.deepEqual(parser.feed("d"), { status: "pending" });
  assert.deepEqual(parser.feed("d"), { status: "command", operator: "delete" });
});
