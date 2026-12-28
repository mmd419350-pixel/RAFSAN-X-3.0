import { registerCommand } from "./registry.js";

const add = (name, category, description, execute, aliases = []) =>
  registerCommand({ name, category, description, execute, aliases });
const send = (ctx, value, extra = {}) =>
  ctx.sock.sendMessage(ctx.chat, { text: value, ...extra }, { quoted: ctx.message });
const arg = (ctx) => String(ctx.rawArgs || "").trim();
const isGroupAdmin = (ctx) => Boolean(ctx.isGroup && (ctx.isAdmin || ctx.isOwner));
const groupOnly = async (ctx) => {
  if (ctx.isGroup) return true;
  await send(ctx, "এই কমান্ডটি শুধু গ্রুপে ব্যবহার করা যাবে।");
  return false;
};
const adminOnly = async (ctx) => {
  if (await groupOnly(ctx) && isGroupAdmin(ctx)) return true;
  if (ctx.isGroup) await send(ctx, "শুধু গ্রুপ অ্যাডমিন ব্যবহার করতে পারবেন।");
  return false;
};
const mentionIds = (meta) => meta.participants.map((p) => p.id);
const jidNum = (jid) => String(jid || "").split("@")[0].split(":")[0];

add("activity", "GROUP", "Show recent message activity tracked by the bot", async (ctx) => {
  if (!await groupOnly(ctx)) return;
  return send(ctx, "📊 Activity tracking starts while the bot is online. Historical activity is not collected.");
});
add("admincount", "GROUP", "Count group admins", async (ctx) => {
  if (!await groupOnly(ctx)) return;
  const m = await ctx.sock.groupMetadata(ctx.chat);
  return send(ctx, "🛡️ Admin count: " + m.participants.filter((p) => p.admin).length);
});
add("membercount", "GROUP", "Count group members", async (ctx) => {
  if (!await groupOnly(ctx)) return;
  const m = await ctx.sock.groupMetadata(ctx.chat);
  return send(ctx, "👥 Members: " + m.participants.length);
});
add("groupowner", "GROUP", "Show the group creator when available", async (ctx) => {
  if (!await groupOnly(ctx)) return;
  const m = await ctx.sock.groupMetadata(ctx.chat);
  const creator = m.participants.find((p) => p.admin === "superadmin");
  return send(ctx, creator ? "👑 Group creator: @" + jidNum(creator.id) : "Group creator information is not available.", creator ? { mentions: [creator.id] } : {});
});
add("myrole", "GROUP", "Show your current group role", async (ctx) => {
  if (!await groupOnly(ctx)) return;
  const m = await ctx.sock.groupMetadata(ctx.chat);
  const p = m.participants.find((x) => jidNum(x.id) === ctx.sender);
  return send(ctx, "Your role: " + (p?.admin === "superadmin" ? "Group creator" : p?.admin ? "Admin" : "Member"));
});
add("announce", "GROUP", "Set group to admin-only announcement mode", async (ctx) => {
  if (!await adminOnly(ctx)) return;
  if (!ctx.botIsAdmin) return send(ctx, "বটকে আগে গ্রুপ অ্যাডমিন করুন।");
  await ctx.sock.groupSettingUpdate(ctx.chat, "announcement");
  return send(ctx, "📢 Group announcement mode enabled.");
});
add("open", "GROUP", "Allow all members to send messages", async (ctx) => {
  if (!await adminOnly(ctx)) return;
  if (!ctx.botIsAdmin) return send(ctx, "বটকে আগে গ্রুপ অ্যাডমিন করুন।");
  await ctx.sock.groupSettingUpdate(ctx.chat, "not_announcement");
  return send(ctx, "🔓 Group is open for messages.");
});
add("close", "GROUP", "Restrict group messages to admins", async (ctx) => {
  if (!await adminOnly(ctx)) return;
  if (!ctx.botIsAdmin) return send(ctx, "বটকে আগে গ্রুপ অ্যাডমিন করুন।");
  await ctx.sock.groupSettingUpdate(ctx.chat, "announcement");
  return send(ctx, "🔒 Group is now admin-only.");
});
add("tagall", "GROUP", "Mention all group members", async (ctx) => {
  if (!await adminOnly(ctx)) return;
  const m = await ctx.sock.groupMetadata(ctx.chat);
  const ids = mentionIds(m);
  const note = arg(ctx) || "সবার দৃষ্টি আকর্ষণ করছি।";
  return send(ctx, "📣 " + note + "\n" + ids.map((id) => "• @" + jidNum(id)).join(" "), { mentions: ids });
}, ["everyone", "totag"]);
add("tagadmins", "GROUP", "Mention group admins", async (ctx) => {
  if (!await groupOnly(ctx)) return;
  const m = await ctx.sock.groupMetadata(ctx.chat);
  const ids = m.participants.filter((p) => p.admin).map((p) => p.id);
  return send(ctx, "🛡️ Admins: " + ids.map((id) => "@" + jidNum(id)).join(" "), { mentions: ids });
}, ["admin"]);
add("rules", "GROUP", "Show saved group rules", async (ctx) => {
  if (!await groupOnly(ctx)) return;
  return send(ctx, ctx.store.get("rules:" + ctx.chat, "📜 এই গ্রুপের নিয়ম এখনো সেট করা হয়নি।"));
});
add("setrules", "GROUP", "Save group rules (admins only)", async (ctx) => {
  if (!await adminOnly(ctx)) return;
  const value = arg(ctx);
  if (!value || value.length > 3000) return send(ctx, "ব্যবহার: .setrules <গ্রুপের নিয়ম>");
  await ctx.store.set("rules:" + ctx.chat, "📜 GROUP RULES\n" + value);
  return send(ctx, "✅ Group rules saved.");
});
add("calc", "TOOLS", "Calculate a basic arithmetic expression", async (ctx) => {
  const value = arg(ctx);
  if (!value || value.length > 80 || !/^[0-9+\-*/().%\s]+$/.test(value)) return send(ctx, "ব্যবহার: .calc 120*(5+2) — শুধু সাধারণ গণিতের চিহ্ন ব্যবহার করুন।");
  try {
    const tokens = value.match(/(?:\d+(?:\.\d*)?|\.\d+|[()+*/%\-])/g) || [];
    if (tokens.join("") !== value.replace(/\s/g, "")) throw new Error("invalid");
    const result = Function('"use strict"; return (' + value + ')')();
    if (!Number.isFinite(result)) throw new Error("invalid");
    return send(ctx, "🧮 Result: " + result);
  } catch { return send(ctx, "সমীকরণটি সঠিক নয়।"); }
});
add("circle", "TOOLS", "Calculate circle area and circumference", async (ctx) => {
  const r = Number(ctx.args[0]);
  if (!Number.isFinite(r) || r <= 0 || r > 1e9) return send(ctx, "ব্যবহার: .circle <radius>");
  return send(ctx, "⭕ Area: " + (Math.PI * r * r).toFixed(2) + "\nCircumference: " + (2 * Math.PI * r).toFixed(2));
});
add("url", "TOOLS", "Validate and display a URL", async (ctx) => {
  try {
    const u = new URL(arg(ctx));
    if (!["http:", "https:"].includes(u.protocol)) throw new Error("scheme");
    return send(ctx, "🔗 Valid URL: " + u.href);
  } catch { return send(ctx, "ব্যবহার: .url https://example.com"); }
});
add("wordcount", "TOOLS", "Count words and characters", async (ctx) => {
  const value = arg(ctx);
  if (!value) return send(ctx, "ব্যবহার: .wordcount <text>");
  return send(ctx, "Words: " + value.split(/\s+/).filter(Boolean).length + "\nCharacters: " + [...value].length);
});
add("compliment", "FUN", "Send a positive compliment", async (ctx) => send(ctx, "✨ " + (arg(ctx) || "তোমার ভালো ব্যবহার আশেপাশের পরিবেশকে সুন্দর করে তোলে।")));
add("roastme", "FUN", "A gentle playful roast", async (ctx) => send(ctx, "😄 তুমি এত ব্যস্ত যে নিজের মেসেজের রিপ্লাই দিতেও রিমাইন্ডার লাগে!"));
add("truth", "FUN", "Give a friendly truth question", async (ctx) => send(ctx, "💬 Truth: এমন কোন ভালো অভ্যাস আছে যা তুমি শুরু করতে চাও?"));
add("dare", "FUN", "Give a safe friendly dare", async (ctx) => send(ctx, "🎯 Dare: কাউকে আন্তরিকভাবে একটি ধন্যবাদ মেসেজ পাঠাও।"));
add("wouldyou", "FUN", "Ask a would-you-rather question", async (ctx) => send(ctx, "🤔 Would you rather: এক সপ্তাহ বই পড়বে, নাকি এক সপ্তাহ নতুন কোনো দক্ষতা শিখবে?"));
add("uptime", "INFO", "Show bot uptime", async (ctx) => {
  const s = Math.floor(process.uptime());
  return send(ctx, "⏱️ Uptime: " + Math.floor(s / 86400) + "d " + Math.floor(s % 86400 / 3600) + "h " + Math.floor(s % 3600 / 60) + "m " + s % 60 + "s");
});
add("version", "INFO", "Show bot version", async (ctx) => send(ctx, "⚡ RAFSAN-X 3.0\nNode " + process.version));
add("botinfo", "INFO", "Show bot status and configuration", async (ctx) => send(ctx, "🤖 RAFSAN-X 3.0\nMode: " + ctx.store.get("mode", "private") + "\nPrefix: " + ctx.store.get("prefix", ".") + "\nCommands: " + "dynamic registry"));
add("setwelcome", "GROUP", "Set the welcome message", async (ctx) => {
  if (!await adminOnly(ctx)) return;
  const value = arg(ctx);
  if (!value || value.length > 800) return send(ctx, "ব্যবহার: .setwelcome <message>");
  await ctx.store.set("welcomeText:" + ctx.chat, value);
  return send(ctx, "✅ Welcome text saved. (Join-event custom text will be used after connection handler update.)");
});
add("setgoodbye", "GROUP", "Set the goodbye message", async (ctx) => {
  if (!await adminOnly(ctx)) return;
  const value = arg(ctx);
  if (!value || value.length > 800) return send(ctx, "ব্যবহার: .setgoodbye <message>");
  await ctx.store.set("goodbyeText:" + ctx.chat, value);
  return send(ctx, "✅ Goodbye text saved. (Leave-event custom text will be used after connection handler update.)");
});
