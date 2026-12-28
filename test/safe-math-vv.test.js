import test from "node:test";
import assert from "node:assert/strict";
import { evaluateArithmetic } from "../src/lib/safe-math.js";
import { getCommand } from "../src/commands/registry.js";
import "../src/commands/core.js";

test("safe calculator handles arithmetic and parentheses", () => {
  assert.equal(evaluateArithmetic("120*(5+2)"), 840);
  assert.equal(evaluateArithmetic("-4 + 2.5 * 2"), 1);
  assert.equal(evaluateArithmetic("10 % 3"), 1);
});

test("safe calculator rejects invalid expressions and division by zero", () => {
  for (const value of ["1/0", "1+process.exit()", "2**3", "(2+3", ""]) {
    assert.throws(() => evaluateArithmetic(value));
  }
});

test("vv aliases are registered without extracting view-once media", () => {
  assert.equal(getCommand("vv"), getCommand("viewonce"));
  assert.equal(getCommand("vv"), getCommand("vo"));
});
