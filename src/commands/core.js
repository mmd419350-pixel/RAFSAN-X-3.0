import os from "node:os";
import sharp from "sharp";
import { config } from "../config.js";
import { registerCommand, listCommands } from "./registry.js";

const text = (value) => String(value ?? "").trim();
const isOwner = (ctx) => Boolean(config.ownerNumber) &&
  text(ctx.sender).replace(/\D/g, "").endsWith(config.ownerNumber);
const isGroupAdmin = (ctx) => Boolean(ctx.isGroup && (ctx.isAdmin || ctx.isOwner));

function reply(ctx, message) {
  return ctx.sock.sendMessage(ctx.chat, { text: message }, { quoted: ctx.message });
}

function command(name, category, description, execute, extra = {}) {
  registerCommand({ name, category, description, execute, ...extra });
}

command("menu", "MENU", "Show all available commands", async (ctx) => {
  const groups = new Map();
  const prefix = ctx.store.get("prefix", config.prefix);
  for (const item of listCommands()) {
    if (!groups.has(item.category)) groups.set(item.category, []);
    groups.get(item.category).push(item);
  }
  const lines = [
    "╭━━〔 ⚡ RAFSAN-X 3.0 ⚡ 〕━━╮",
    `┃ 👑 Owner : ${config.ownerName}`,
    `┃ 🛡️ Admin : ${config.adminName}`,
    `┃ 🔧 Prefix: ${prefix}`,
    `┃ 📦 Commands: ${listCommands().length}`,
    "┣━━━━━━━━━━━━━━━━━━━━━━━┫"
  ];
  for (const [category, items] of groups) {
    lines.push(`┃ ✦ ${category}`);
    for (const item of items) lines.push(`┃   • ${prefix}${item.name} — ${item.description}`);
    lines.push("┣━━━━━━━━━━━━━━━━━━━━━━━┫");
  }
  lines.push("┃ FAST • STABLE • MODULAR", "╰━━━━━━━━━━━━━━━━━━━━━━━╯");
  const menuText = lines.join("\n");
  if (config.menuMedia === "video" && config.menuVideoUrl) {
    return ctx.sock.sendMessage(ctx.chat, { video: { url: config.menuVideoUrl }, caption: menuText }, { quoted: ctx.message });
  }
  if (config.menuMedia !== "text" && config.menuImageUrl) {
    const response = await fetch(config.menuImageUrl, { signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error("Menu image request failed: " + response.status);
    const source = Buffer.from(await response.arrayBuffer());
    const image = await sharp(source).png().toBuffer();
    return ctx.sock.sendMessage(ctx.chat, { image, caption: menuText }, { quoted: ctx.message });
  }
  return reply(ctx, menuText);
}, { aliases: ["help", "commands"] });

command("ping", "GENERAL", "Check bot response", async (ctx) => reply(ctx, "🏓 Pong! RAFSAN-X 3.0 is responding."), { aliases: ["p"] });
command("owner", "INFO", "Show configured owner label", async (ctx) => reply(ctx, `👑 Bot Owner: ${config.ownerName}\n🛡️ Admin: ${config.adminName}`));
command("about", "INFO", "Show bot information", async (ctx) => reply(ctx, "⚡ RAFSAN-X 3.0\nModular WhatsApp bot. Features are enabled only after implementation and configuration."));
command("runtime", "INFO", "Show uptime and system information", async (ctx) => {
  const seconds = Math.floor(process.uptime());
  const uptime = [Math.floor(seconds / 86400), Math.floor((seconds % 86400) / 3600), Math.floor((seconds % 3600) / 60), seconds % 60];
  return reply(ctx, `⏱️ Uptime: ${uptime[0]}d ${uptime[1]}h ${uptime[2]}m ${uptime[3]}s\n🖥️ Platform: ${os.platform()}\n🟢 Node: ${process.version}`);
});
command("prefix", "GENERAL", "Show command prefix", async (ctx) => reply(ctx, `Current prefix: ${ctx.store.get("prefix", config.prefix)}`));
command("setprefix", "OWNER", "Change command prefix (owner only)", async (ctx) => {
  if (!isOwner(ctx)) return reply(ctx, "⛔ Owner only.");
  const next = text(ctx.args[0]);
  if (!next || next.length > 3 || /\s/.test(next)) return reply(ctx, "Usage: .setprefix <1-3 characters>");
  await ctx.store.set("prefix", next);
  return reply(ctx, `✅ Prefix updated to: ${next}`);
});
command("groupinfo", "GROUP", "Show current group information", async (ctx) => {
  if (!ctx.isGroup) return reply(ctx, "This command works in groups only.");
  const meta = await ctx.sock.groupMetadata(ctx.chat);
  const admins = meta.participants.filter((p) => p.admin).length;
  return reply(ctx, `👥 Group: ${meta.subject}\n🆔 Members: ${meta.participants.length}\n🛡️ Admins: ${admins}`);
});
command("admins", "GROUP", "List group admins", async (ctx) => {
  if (!ctx.isGroup) return reply(ctx, "This command works in groups only.");
  const meta = await ctx.sock.groupMetadata(ctx.chat);
  const participants = meta.participants.filter((p) => p.admin);
  const admins = participants.map((p) => "• @" + p.id.split("@")[0]);
  return ctx.sock.sendMessage(ctx.chat, { text: "🛡️ Group admins\n" + (admins.join("\n") || "No admins found."), mentions: participants.map((p) => p.id) }, { quoted: ctx.message });
});
for (const [name, label] of [["antilink", "Anti-link"], ["antispam", "Anti-spam"], ["welcome", "Welcome"], ["goodbye", "Goodbye"]]) {
  command(name, "GROUP", `View or toggle ${label.toLowerCase()} protection`, async (ctx) => {
    if (!ctx.isGroup) return reply(ctx, "This command works in groups only.");
    if (!isGroupAdmin(ctx)) return reply(ctx, "⛔ Group admins only.");
    const choice = text(ctx.args[0]).toLowerCase();
    const current = Boolean(ctx.groupSettings[name]);
    if (!["on", "off"].includes(choice)) return reply(ctx, `${label}: ${current ? "ON" : "OFF"}. Use .${name} on/off`);
    await ctx.saveGroupSetting(name, choice === "on");
    return reply(ctx, `✅ ${label}: ${choice.toUpperCase()}.`);
  });
}
command("groupstatus", "GROUP", "Show group feature settings", async (ctx) => {
  if (!ctx.isGroup) return reply(ctx, "This command works in groups only.");
  const s = ctx.groupSettings || {};
  return reply(ctx, `╭━━〔 GROUP STATUS 〕━━╮\n🔗 Anti-link: ${s.antilink ? "ON" : "OFF"}\n🚦 Anti-spam: ${s.antispam ? "ON" : "OFF"}\n🌊 Anti-flood: ${s.antiflood ? "ON" : "OFF"}\n⏱️ Slowmode: ${s.slowmodeSeconds ? s.slowmodeSeconds + "s" : "OFF"}\n🖼️ Anti-media: ${s.antimedia ? "ON" : "OFF"}\n↪️ Anti-forward: ${s.antiforward ? "ON" : "OFF"}\n📣 Anti-mention: ${s.antimention ? "ON" : "OFF"}\n👋 Welcome: ${s.welcome ? "ON" : "OFF"}\n👋 Goodbye: ${s.goodbye ? "ON" : "OFF"}\n╰━━━━━━━━━━━━━━━━━━╯`);
});
command("autoreply", "GENERAL", "Toggle simple automatic reply", async (ctx) => {
  if (!isOwner(ctx)) return reply(ctx, "⛔ Owner only.");
  const choice = text(ctx.args[0]).toLowerCase();
  if (!["on", "off"].includes(choice)) return reply(ctx, `Auto-reply is ${ctx.store.get("autoreply", false) ? "ON" : "OFF"}. Use .autoreply on/off`);
  await ctx.store.set("autoreply", choice === "on");
  return reply(ctx, `✅ Auto-reply: ${choice.toUpperCase()}.`);
});
command("setautoreply", "OWNER", "Set automatic reply text", async (ctx) => {
  if (!isOwner(ctx)) return reply(ctx, "⛔ Owner only.");
  const value = text(ctx.rawArgs);
  if (!value || value.length > 500) return reply(ctx, "Usage: .setautoreply <text up to 500 characters>");
  await ctx.store.set("autoreplyText", value);
  return reply(ctx, "✅ Auto-reply text saved.");
});
command("mode", "OWNER", "View or change bot access mode", async (ctx) => {
  if (!isOwner(ctx)) return reply(ctx, "⛔ Owner only.");
  const modes = {
    public: { title: "🌍 PUBLIC", detail: "সবাই গ্রুপ ও ব্যক্তিগত চ্যাটে কমান্ড ব্যবহার করতে পারবে।" },
    groups: { title: "👥 GROUPS", detail: "শুধু গ্রুপ চ্যাটে কমান্ড চলবে। Owner সবসময় bypass করতে পারবে।" },
    dms: { title: "💬 DMS", detail: "শুধু ব্যক্তিগত চ্যাটে কমান্ড চলবে। Owner bypass করতে পারবে।" },
    admins: { title: "🛡️ ADMINS", detail: "শুধু গ্রুপের অ্যাডমিন এবং Owner কমান্ড ব্যবহার করতে পারবে।" },
    private: { title: "🔒 PRIVATE", detail: "শুধু Owner কমান্ড ব্যবহার করতে পারবে।" },
    silent: { title: "🔇 SILENT", detail: "শুধু Owner কমান্ড ব্যবহার করতে পারবে।" },
    default: { title: "📝 DEFAULT", detail: "Public mode এবং স্বাভাবিক command access চালু হবে।" }
  };
  const current = String(ctx.store.get("mode", config.mode) || "private").toLowerCase();
  const choice = text(ctx.args[0]).toLowerCase();
  if (!choice || choice === "status" || choice === "help") {
    const active = modes[current] || modes.private;
    return reply(ctx,
      "╭━━〔 RAFSAN-X BOT MODE 〕━━╮\n" +
      "📍 Current: " + active.title + "\n" +
      active.detail + "\n\n" +
      "Available modes:\n" +
      "🌍 .mode public\n" +
      "👥 .mode groups\n" +
      "💬 .mode dms\n" +
      "🛡️ .mode admins\n" +
      "🔒 .mode private\n" +
      "🔇 .mode silent\n" +
      "📝 .mode default\n" +
      "╰━━━━━━━━━━━━━━━━━━━━━━╯"
    );
  }
  if (!Object.hasOwn(modes, choice)) {
    return reply(ctx, "❌ Unknown mode. Use .mode to view the available modes.");
  }
  const next = choice === "default" ? "public" : choice;
  await ctx.store.set("mode", next);
  return reply(ctx, "✅ BOT MODE UPDATED\n\n" + modes[choice].title + "\n" + modes[choice].detail + "\n\nCurrent mode saved permanently.");
}, { aliases: ["botmode", "setmode"] });
command("bot", "QUOTES", "Show a short Islamic reminder", async (ctx) => reply(ctx, "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\nBe honest, be kind, and keep patience. Every good deed matters."));
command("bestfriend", "FUN", "Show a friendly message", async (ctx) => reply(ctx, "🤝 A good friend supports you, respects you, and helps you grow."));

import "./utility.js";
import "./advanced.js";

import "./bunny-pack.js";

import "./extended-pack.js";

import "./safe-pack.js";

import "./feature-pack.js";

import "./mega-pack.js";

import "./automation-pack.js";

import "./media-pack.js";

import "./gaaju-inspired-pack.js";

import "./gaaju-games-pack.js";

import "./gaaju-utility-pack.js";

import "./vv-pack.js";

import "./font-pack.js";
import "./npm-pack.js";
import "./join-requests-pack.js";
