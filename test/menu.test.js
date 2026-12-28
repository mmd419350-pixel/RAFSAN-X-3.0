import test from "node:test";
import assert from "node:assert/strict";
import { listCommands, getCommand, getCommandCount } from "../src/commands/registry.js";
import "../src/commands/core.js";
import { renderMenu } from "../src/menu/renderer.js";

test("core command registry contains real handlers", () => {
  assert.ok(getCommandCount() >= 15);
  assert.equal(typeof getCommand("ping")?.execute, "function");
});

test("menu aliases resolve to the same command", () => {
  assert.equal(getCommand("help"), getCommand("menu"));
  assert.equal(getCommand("p"), getCommand("ping"));
});

test("every registered command has a name, category and handler", () => {
  for (const command of listCommands()) {
    assert.ok(command.name);
    assert.ok(command.category);
    assert.equal(typeof command.execute, "function");
  }
});

test("menu count matches the registered handler count", () => {
  const menu = renderMenu();
  assert.match(menu, /RAFSAN-X 3\.0/);
  assert.match(menu, new RegExp(`Commands: ${getCommandCount()}`));
  assert.match(menu, /\.menu/);
});


test("advanced group, sticker and music commands are registered", async () => {
  const { getCommand } = await import("../src/commands/registry.js");
  await import("../src/commands/core.js");
  for (const name of ["kick", "promote", "demote", "groupname", "groupdesc", "grouplink", "revokelink", "mute", "unmute", "tagadmins", "sticker", "toimg", "play", "song"]) {
    assert.ok(getCommand(name), `missing command: ${name}`);
  }
});
