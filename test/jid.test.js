import test from "node:test";
import assert from "node:assert/strict";
import { normalizeJid, jidNumber, isSameJid } from "../src/whatsapp/jid.js";

test("normalizes device-qualified WhatsApp JIDs without dropping the server", () => {
  assert.equal(normalizeJid("8801712345678:12@s.whatsapp.net"), "8801712345678@s.whatsapp.net");
});

test("recognizes Message yourself chat as the linked account", () => {
  assert.equal(isSameJid("8801712345678@s.whatsapp.net", "8801712345678:12@s.whatsapp.net"), true);
  assert.equal(isSameJid("8801712345678@s.whatsapp.net", "8801812345678@s.whatsapp.net"), false);
});

test("extracts the number from a device-qualified JID", () => {
  assert.equal(jidNumber("8801712345678:12@s.whatsapp.net"), "8801712345678");
});
