import test from "node:test";
import assert from "node:assert/strict";
import { commandCatalog, getCategories } from "../src/menu/catalog.js";
import { renderMenu } from "../src/menu/renderer.js";

test("starter command catalog is non-empty", () => {
  assert.ok(commandCatalog.length > 0);
});

test("categories contain all registered starter commands", () => {
  const grouped = getCategories();
  assert.equal(grouped.reduce((sum, [, items]) => sum + items.length, 0), commandCatalog.length);
});

test("menu includes bot name, prefix and real catalog count", () => {
  const menu = renderMenu();
  assert.match(menu, /RAFSAN-X 3\.0/);
  assert.match(menu, /\.menu/);
  assert.match(menu, new RegExp(String(commandCatalog.length)));
});
