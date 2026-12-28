import test from "node:test";
import assert from "node:assert/strict";
import { getCommand } from "../src/commands/registry.js";
import "../src/commands/core.js";

test("GAAJU-inspired safe extras are registered", () => {
  for (const name of ["font", "allfont", "npm", "joinrequests", "acceptrequest", "rejectrequest"]) {
    assert.equal(typeof getCommand(name)?.execute, "function", "missing command: " + name);
  }
  assert.equal(getCommand("fonts"), getCommand("font"));
  assert.equal(getCommand("npminfo"), getCommand("npm"));
});
