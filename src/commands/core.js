import os from "node:os";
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
  for (const item of listCommands()) {
    if (!groups.has(item.category)) groups.set(item.category, []);
    groups.get(item.category).push(item);
  }
  const lines = [
    "╭━━〔 ⚡ RAFSAN-X 3.0 ⚡ 〕━━╮",
    `┃ 👑 Owner : ${config.ownerName}`,
    `┃ 🛡️ Admin : ${config.adminName}`,
    `┃ 🔧 Prefix: ${config.prefix}`,
    `┃ 📦 Commands: ${listCommands().length}`,
    "┣━━━━━━━━━━━━━━━━━━━━━━━┫"
  ];
  for (const [category, items] of groups) {
    lines.push(`┃ ✦ ${category}`);
    for (const item of items) lines.push(`┃   • ${config.prefix}${item.name} — ${item.description}`);
    lines.push("┣━━━━━━━━━━━━━━━━━━━━━━━┫");
  }
  lines.push("┃ FAST • STABLE • MODULAR", "╰━━━━━━━━━━━━━━━━━━━━━━━╯");
  return reply(ctx, lines.join("\n"));
}, { aliases: ["help", "commands"] });

command("ping", "GENERAL", "Check bot response", async (ctx) => reply(ctx, "🏓 Pong! RAFSAN-X 3.0 is responding."), { aliases: ["p"] });
command("owner", "INFO", "Show configured owner label", async (ctx) => reply(ctx, `👑 Bot Owner: ${config.ownerName}\n🛡️ Admin: ${config.adminName}`));
command("about", "INFO", "Show bot information", async (ctx) => reply(ctx, "⚡ RAFSAN-X 3.0\nModular WhatsApp bot. Features are enabled only after implementation and configuration."));
command("runtime", "INFO", "Show uptime and system information", async (ctx) => {
  const seconds = Math.floor(process.uptime());
  const uptime = [Math.floor(seconds / 86400), Math.floor((seconds % 86400) / 3600), Math.floor((seconds % 3600) / 60), seconds % 60];
  return reply(ctx, `⏱️ Uptime: ${uptime[0]}d ${uptime[1]}h ${uptime[2]}m ${uptime[3]}s\n🖥️ Platform: ${os.platform()}\n🟢 Node: ${process.version}`);
});
command("prefix", "GENERAL", "Show command prefix", async (ctx) => reply(ctx, `Current prefix: ${config.prefix}`));
command("setprefix", "OWNER", "Change command prefix (owner only)", async (ctx) => {
  if (!isOwner(ctx)) return reply(ctx, "⛔ Owner only.");
  const next = text(ctx.args[0]);
  if (!next || next.length > 3 || /\s/.test(next)) return reply(ctx, "Usage: .setprefix <1-3 characters>");
  await ctx.store.set("prefix", next);
  return reply(ctx, `✅ Prefix updated to: ${next}\nRestart the bot to apply it everywhere.`);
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
  const admins = meta.participants.filter((p) => p.admin).map((p) => "• @" + p.id.split("@")[0]);
  return ctx.sock.sendMessage(ctx.chat, { text: "🛡️ Group admins\n" + (admins.join("\n") || "No admins found."), mentions: meta.participants.filter((p) => p.admin).map((p) => p.id) }, { quoted: ctx.message });
});
command("antispam", "GROUP", "View or toggle basic anti-spam setting", async (ctx) => {
  if (!ctx.isGroup) return reply(ctx, "This command works in groups only.");
  if (!isGroupAdmin(ctx)) return reply(ctx, "⛔ Group admins only.");
  const current = Boolean(ctx.groupSettings.antispam);
  const choice = text(ctx.args[0]).toLowerCase();
  if (!["on", "off"].includes(choice)) return reply(ctx, `Anti-spam is ${current ? "ON" : "OFF"}. Use .antispam on/off`);
  await ctx.saveGroupSetting("antispam", choice === "on");
  return reply(ctx, `✅ Anti-spam setting: ${choice.toUpperCase()}. (Message filtering handler will be enabled in the moderation module.)`);
});
command("welcome", "GROUP", "View or toggle welcome messages", async (ctx) => {
  if (!ctx.isGroup) return reply(ctx, "This command works in groups only.");
  if (!isGroupAdmin(ctx)) return reply(ctx, "⛔ Group admins only.");
  const choice = text(ctx.args[0]).toLowerCase();
  if (!["on", "off"].includes(choice)) return reply(ctx, `Welcome is ${ctx.groupSettings.welcome ? "ON" : "OFF"}. Use .welcome on/off`);
  await ctx.saveGroupSetting("welcome", choice === "on");
  return reply(ctx, `✅ Welcome setting: ${choice.toUpperCase()}.`);
});
command("goodbye", "GROUP", "View or toggle goodbye messages", async (ctx) => {
  if (!ctx.isGroup) return reply(ctx, "This command works in groups only.");
  if (!isGroupAdmin(ctx)) return reply(ctx, "⛔ Group admins only.");
  const choice = text(ctx.args[0]).toLowerCase();
  if (!["on", "off"].includes(choice)) return reply(ctx, `Goodbye is ${ctx.groupSettings.goodbye ? "ON" : "OFF"}. Use .goodbye on/off`);
  await ctx.saveGroupSetting("goodbye", choice === "on");
  return reply(ctx, `✅ Goodbye setting: ${choice.toUpperCase()}.`);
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
command("mode", "OWNER", "Show or change bot mode", async (ctx) => {
  if (!isOwner(ctx)) return reply(ctx, "⛔ Owner only.");
  const choice = text(ctx.args[0]).toLowerCase();
  if (!["public", "private"].includes(choice)) return reply(ctx, `Current mode: ${ctx.store.get("mode", config.mode)}. Use .mode public/private`);
  await ctx.store.set("mode", choice);
  return reply(ctx, `✅ Bot mode set to ${choice}.`);
});
command("groupstatus", "GROUP", "Show group feature settings", async (ctx) => {
  if (!ctx.isGroup) return reply(ctx, "This command works in groups only.");
  const s = ctx.groupSettings;
  return reply(ctx, `⚙️ Group settings\nAnti-spam: ${s.antispam ? "ON" : "OFF"}\nWelcome: ${s.welcome ? "ON" : "OFF"}\nGoodbye: ${s.goodbye ? "ON" : "OFF"}`);
});
