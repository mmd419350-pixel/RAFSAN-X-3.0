import { registerCommand } from "./registry.js";

const add = (name, category, description, execute, aliases = []) =>
  registerCommand({ name, category, description, execute, aliases });
const arg = (ctx) => String(ctx.rawArgs || "").trim();
const send = (ctx, value, extra = {}) =>
  ctx.sock.sendMessage(ctx.chat, { text: String(value), ...extra }, { quoted: ctx.message });
const groupOnly = async (ctx) => {
  if (ctx.isGroup) return true;
  await send(ctx, "এই কমান্ডটি শুধু গ্রুপে ব্যবহার করা যাবে।");
  return false;
};
const adminOnly = async (ctx) => {
  if (!await groupOnly(ctx)) return false;
  if (ctx.isAdmin || ctx.isOwner) return true;
  await send(ctx, "⛔ শুধু গ্রুপ অ্যাডমিন ব্যবহার করতে পারবেন।");
  return false;
};
const botAdmin = async (ctx) => {
  if (!await adminOnly(ctx)) return false;
  if (ctx.botIsAdmin) return true;
  await send(ctx, "⚠️ আগে বটকে গ্রুপ অ্যাডমিন করুন।");
  return false;
};
const jidNum = (jid) => String(jid || "").split("@")[0].split(":")[0];
const mentioned = (ctx) =>
  ctx.message.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0] ||
  ctx.message.message?.extendedTextMessage?.contextInfo?.participant ||
  null;
const quotedInfo = (ctx) => ctx.message.message?.extendedTextMessage?.contextInfo || {};
const mediaOf = (message = {}) =>
  message.imageMessage || message.videoMessage || message.audioMessage ||
  message.documentMessage || message.stickerMessage || null;
const isOwner = (ctx) => Boolean(ctx.isOwner);

// ─── GROUP CONTROL / MODERATION ──────────────────────────────────────────────
add("kickall", "GROUP-ADMIN", "Remove non-admin members after owner confirmation", async (ctx) => {
  if (!await botAdmin(ctx)) return;
  if (!isOwner(ctx)) return send(ctx, "⛔ এই bulk action শুধু bot owner চালাতে পারবেন।");
  if (arg(ctx) !== "CONFIRM") return send(ctx, "⚠️ সব non-admin সদস্যকে remove করবে। নিশ্চিত হলে লিখুন: .kickall CONFIRM");
  const meta = await ctx.sock.groupMetadata(ctx.chat);
  const bot = jidNum(ctx.sock.user?.id);
  const targets = meta.participants.filter((p) => !p.admin && jidNum(p.id) !== bot && jidNum(p.id) !== ctx.sender).map((p) => p.id);
  if (!targets.length) return send(ctx, "কোনো non-admin member পাওয়া যায়নি।");
  let done = 0;
  for (let i = 0; i < targets.length; i += 10) {
    const batch = targets.slice(i, i + 10);
    try { await ctx.sock.groupParticipantsUpdate(ctx.chat, batch, "remove"); done += batch.length; }
    catch { /* Continue with remaining batches; report only confirmed batches. */ }
  }
  return send(ctx, "🧹 Kickall finished. Requested removals: " + done + "/" + targets.length + ". WhatsApp may reject protected or unavailable targets.");
});
add("kickadmins", "GROUP-ADMIN", "Remove admins only with creator-level bot permission and confirmation", async (ctx) => {
  if (!await botAdmin(ctx)) return;
  if (!isOwner(ctx)) return send(ctx, "⛔ এই bulk action শুধু bot owner চালাতে পারবেন।");
  if (arg(ctx) !== "REMOVE ADMINS") return send(ctx, "⚠️ এটি admin সদস্যদের remove করবে। নিশ্চিত হলে লিখুন: .kickadmins REMOVE ADMINS");
  const meta = await ctx.sock.groupMetadata(ctx.chat);
  const botId = jidNum(ctx.sock.user?.id);
  const botParticipant = meta.participants.find((p) => jidNum(p.id) === botId);
  if (botParticipant?.admin !== "superadmin") return send(ctx, "⛔ WhatsApp permission অনুযায়ী বটকে group creator/superadmin হতে হবে।");
  const targets = meta.participants.filter((p) => p.admin && p.admin !== "superadmin" && jidNum(p.id) !== botId && jidNum(p.id) !== ctx.sender).map((p) => p.id);
  if (!targets.length) return send(ctx, "কোনো removable admin পাওয়া যায়নি।");
  let done = 0;
  for (let i = 0; i < targets.length; i += 5) {
    const batch = targets.slice(i, i + 5);
    try { await ctx.sock.groupParticipantsUpdate(ctx.chat, batch, "remove"); done += batch.length; }
    catch { /* Continue safely and report the number of successful requests. */ }
  }
  return send(ctx, "🛡️ Admin removal finished. Requested removals: " + done + "/" + targets.length + ".");
});
add("delete", "GROUP-ADMIN", "Delete one replied group message when the bot is an admin", async (ctx) => {
  if (!await botAdmin(ctx)) return;
  const q = quotedInfo(ctx);
  if (!q.stanzaId || !q.participant) return send(ctx, "যে মেসেজটি delete করতে চান সেটিতে reply দিয়ে .delete লিখুন।");
  return ctx.sock.sendMessage(ctx.chat, { delete: { remoteJid: ctx.chat, fromMe: false, id: q.stanzaId, participant: q.participant } });
}, ["del"]);
add("warn", "GROUP-ADMIN", "Add a warning to a mentioned or replied member", async (ctx) => {
  if (!await adminOnly(ctx)) return;
  const target = mentioned(ctx);
  if (!target) return send(ctx, "ব্যবহার: .warn @member | কারণ");
  const reason = arg(ctx).split("|").slice(1).join("|").trim().slice(0, 180) || "কারণ উল্লেখ করা হয়নি";
  const key = "warnings:" + ctx.chat;
  const data = ctx.store.get(key, {});
  const id = jidNum(target);
  data[id] = [...(data[id] || []), { reason, by: ctx.sender, at: Date.now() }].slice(-20);
  await ctx.store.set(key, data);
  return send(ctx, "⚠️ @" + id + " warning " + data[id].length + "/3\nকারণ: " + reason, { mentions: [target] });
});
add("warnings", "GROUP-ADMIN", "Show warnings for a mentioned or replied member", async (ctx) => {
  if (!await groupOnly(ctx)) return;
  const target = mentioned(ctx);
  const id = target ? jidNum(target) : ctx.sender;
  const items = ctx.store.get("warnings:" + ctx.chat, {})[id] || [];
  return send(ctx, "⚠️ Warnings for @" + id + ": " + items.length + "\n" + (items.map((w, i) => (i + 1) + ". " + w.reason).join("\n") || "No warnings."), { mentions: target ? [target] : [ctx.senderJid] });
});
add("unwarn", "GROUP-ADMIN", "Remove the latest warning from a member", async (ctx) => {
  if (!await adminOnly(ctx)) return;
  const target = mentioned(ctx);
  if (!target) return send(ctx, "ব্যবহার: .unwarn @member");
  const key = "warnings:" + ctx.chat;
  const data = ctx.store.get(key, {});
  const id = jidNum(target);
  if (!data[id]?.length) return send(ctx, "এই সদস্যের কোনো warning নেই।");
  data[id].pop();
  if (!data[id].length) delete data[id];
  await ctx.store.set(key, data);
  return send(ctx, "✅ @" + id + " এর সর্বশেষ warning সরানো হয়েছে।", { mentions: [target] });
});
add("resetwarn", "GROUP-ADMIN", "Clear warnings for one member or the whole group", async (ctx) => {
  if (!await adminOnly(ctx)) return;
  const key = "warnings:" + ctx.chat;
  const data = ctx.store.get(key, {});
  const target = mentioned(ctx);
  if (target) delete data[jidNum(target)];
  else if (arg(ctx) === "ALL CONFIRM") {
    for (const id of Object.keys(data)) delete data[id];
  } else return send(ctx, "একজনের জন্য .resetwarn @member অথবা সব warning মুছতে .resetwarn ALL CONFIRM");
  await ctx.store.set(key, data);
  return send(ctx, target ? "✅ Member warnings cleared." : "✅ All group warnings cleared.");
});
add("groupmembers", "GROUP-TOOLS", "List group members with a safe output limit", async (ctx) => {
  if (!await groupOnly(ctx)) return;
  const meta = await ctx.sock.groupMetadata(ctx.chat);
  const list = meta.participants.slice(0, 80);
  return send(ctx, "👥 MEMBERS (" + meta.participants.length + ")\n" + list.map((p, i) => (i + 1) + ". @" + jidNum(p.id) + (p.admin ? " 🛡️" : "")).join("\n") + (meta.participants.length > list.length ? "\n…আরও সদস্য আছে।" : ""), { mentions: list.map((p) => p.id) });
});
add("groupadmins", "GROUP-TOOLS", "List group admins and creator", async (ctx) => {
  if (!await groupOnly(ctx)) return;
  const meta = await ctx.sock.groupMetadata(ctx.chat);
  const list = meta.participants.filter((p) => p.admin);
  return send(ctx, "🛡️ GROUP ADMINS\n" + (list.map((p) => "• @" + jidNum(p.id) + (p.admin === "superadmin" ? " 👑 Creator" : "")).join("\n") || "No admins found."), { mentions: list.map((p) => p.id) });
});
add("groupjid", "GROUP-TOOLS", "Show the current group chat identifier", async (ctx) => {
  if (!await groupOnly(ctx)) return;
  return send(ctx, "🆔 Group ID: " + ctx.chat);
});
add("groupdescview", "GROUP-TOOLS", "Show the current group description", async (ctx) => {
  if (!await groupOnly(ctx)) return;
  const meta = await ctx.sock.groupMetadata(ctx.chat);
  return send(ctx, "📝 " + (meta.desc || "No group description set."));
});
add("groupaudit", "GROUP-TOOLS", "Show a compact group metadata audit", async (ctx) => {
  if (!await groupOnly(ctx)) return;
  const m = await ctx.sock.groupMetadata(ctx.chat);
  const s = ctx.groupSettings || {};
  return send(ctx, "╭━━〔 GROUP AUDIT 〕━━╮\nName: " + m.subject + "\nMembers: " + m.participants.length + "\nAdmins: " + m.participants.filter((p) => p.admin).length + "\nAnnouncement: " + Boolean(m.announce) + "\nAnti-link: " + Boolean(s.antilink) + "\nAnti-spam: " + Boolean(s.antispam) + "\nAnti-flood: " + Boolean(s.antiflood) + "\n╰━━━━━━━━━━━━━━━━━━╯");
});
add("groupstorystatus", "GROUP-TOOLS", "Explain WhatsApp group story/status support", async (ctx) => {
  if (!await groupOnly(ctx)) return;
  return send(ctx, "ℹ️ WhatsApp groups do not have a separate group Story/Status feed supported by this bot. তাই group story status delete করার কোনো বাস্তব group command নেই।");
});
add("lock", "GROUP-ADMIN", "Restrict group messages to admins", async (ctx) => {
  if (!await botAdmin(ctx)) return;
  await ctx.sock.groupSettingUpdate(ctx.chat, "announcement");
  return send(ctx, "🔒 Group locked: admins can send messages.");
});
add("unlock", "GROUP-ADMIN", "Allow all group members to send messages", async (ctx) => {
  if (!await botAdmin(ctx)) return;
  await ctx.sock.groupSettingUpdate(ctx.chat, "not_announcement");
  return send(ctx, "🔓 Group unlocked: all members can send messages.");
});
add("slowmode", "GROUP-PROTECT", "Set per-member message cooldown in seconds or turn off", async (ctx) => {
  if (!await adminOnly(ctx)) return;
  const value = arg(ctx).toLowerCase();
  if (value === "off") {
    await ctx.saveGroupSetting("slowmodeSeconds", 0);
    return send(ctx, "⏱️ Slowmode OFF.");
  }
  const seconds = Number(value);
  if (!Number.isInteger(seconds) || seconds < 2 || seconds > 300) return send(ctx, "ব্যবহার: .slowmode 10 (২–৩০০ সেকেন্ড) অথবা .slowmode off");
  await ctx.saveGroupSetting("slowmodeSeconds", seconds);
  return send(ctx, "⏱️ Slowmode set to " + seconds + " seconds per member.");
});
for (const [name, key, label] of [
  ["antimedia", "antimedia", "Anti-media"],
  ["antiforward", "antiforward", "Anti-forward"],
  ["antimention", "antimention", "Anti-mention"]
]) {
  add(name, "GROUP-PROTECT", "Toggle " + label.toLowerCase() + " group protection", async (ctx) => {
    if (!await adminOnly(ctx)) return;
    const choice = arg(ctx).toLowerCase();
    if (!["on", "off"].includes(choice)) return send(ctx, label + ": " + (ctx.groupSettings?.[key] ? "ON" : "OFF") + "\nব্যবহার: ." + name + " on/off");
    await ctx.saveGroupSetting(key, choice === "on");
    return send(ctx, "🛡️ " + label + " " + choice.toUpperCase());
  });
}
add("adminhelp", "GROUP-ADMIN", "Show group moderation command help", async (ctx) => {
  if (!await groupOnly(ctx)) return;
  return send(ctx, "🛡️ ADMIN COMMANDS\n.kick @member\n.promote @member\n.demote @member\n.warn @member | reason\n.warnings @member\n.unwarn @member\n.resetwarn @member\n.delete (reply)\n.lock / .unlock\n.slowmode 10/off\n.antimedia on/off\n.antiforward on/off\n.antimention on/off\n.kickall CONFIRM (owner)\n.kickadmins REMOVE ADMINS (owner + creator-level bot)");
});
add("tagrandom", "GROUP-TOOLS", "Mention one random group member", async (ctx) => {
  if (!await groupOnly(ctx)) return;
  const meta = await ctx.sock.groupMetadata(ctx.chat);
  const pool = meta.participants.filter((p) => !p.admin);
  if (!pool.length) return send(ctx, "কোনো সাধারণ সদস্য পাওয়া যায়নি।");
  const p = pool[Math.floor(Math.random() * pool.length)];
  return send(ctx, "🎯 Random member: @" + jidNum(p.id), { mentions: [p.id] });
});
add("pickmember", "GROUP-TOOLS", "Pick a random member for a friendly activity", async (ctx) => {
  if (!await groupOnly(ctx)) return;
  const meta = await ctx.sock.groupMetadata(ctx.chat);
  const p = meta.participants[Math.floor(Math.random() * meta.participants.length)];
  return send(ctx, "🎲 নির্বাচিত সদস্য: @" + jidNum(p.id), { mentions: [p.id] });
});
add("mentioncount", "GROUP-TOOLS", "Count mentions in the replied or current message", async (ctx) => {
  const ids = ctx.message.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];
  return send(ctx, "👥 Mentions: " + ids.length);
});
add("groupbackup", "GROUP-TOOLS", "Export group settings summary as text", async (ctx) => {
  if (!await adminOnly(ctx)) return;
  const m = await ctx.sock.groupMetadata(ctx.chat);
  const s = ctx.groupSettings || {};
  return send(ctx, "📦 GROUP SETTINGS BACKUP\nName: " + m.subject + "\nDescription: " + (m.desc || "") + "\n" + Object.entries(s).map(([k, v]) => k + ": " + v).join("\n") + "\nNote: This is a text summary, not a restorable full WhatsApp backup.");
});

// ─── GENERAL / TEXT / CONVERSION TOOLS ────────────────────────────────────────
add("textstats", "TEXT-TOOLS", "Show words, characters, lines and estimated reading time", async (ctx) => {
  const s = arg(ctx);
  if (!s) return send(ctx, "ব্যবহার: .textstats <text>");
  return send(ctx, "📝 TEXT STATS\nWords: " + (s.match(/\S+/g) || []).length + "\nCharacters: " + [...s].length + "\nLines: " + s.split(/\r?\n/).length + "\nReading: " + Math.max(1, Math.ceil(s.trim().split(/\s+/).length / 200)) + " min");
});
add("readingtime", "TEXT-TOOLS", "Estimate reading time for supplied text", async (ctx) => {
  const s = arg(ctx); if (!s) return send(ctx, "ব্যবহার: .readingtime <text>");
  return send(ctx, "⏱️ আনুমানিক পড়ার সময়: " + Math.max(1, Math.ceil((s.match(/\S+/g) || []).length / 200)) + " মিনিট");
});
add("slug", "TEXT-TOOLS", "Convert text into a URL-friendly slug", async (ctx) => {
  const s = arg(ctx); if (!s) return send(ctx, "ব্যবহার: .slug <text>");
  return send(ctx, s.toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, ""));
});
add("initials", "TEXT-TOOLS", "Create initials from a name or phrase", async (ctx) => {
  const s = arg(ctx); if (!s) return send(ctx, "ব্যবহার: .initials <name>");
  return send(ctx, s.trim().split(/\s+/).map((w) => [...w][0]?.toLocaleUpperCase() || "").join(""));
});
add("randomcase", "TEXT-TOOLS", "Randomize the letter case of text", async (ctx) => {
  const s = arg(ctx); if (!s) return send(ctx, "ব্যবহার: .randomcase <text>");
  return send(ctx, [...s].map((c) => Math.random() < .5 ? c.toLowerCase() : c.toUpperCase()).join(""));
});
add("rot13", "TEXT-TOOLS", "Apply ROT13 text encoding", async (ctx) => {
  const s = arg(ctx); if (!s) return send(ctx, "ব্যবহার: .rot13 <text>");
  return send(ctx, s.replace(/[a-z]/gi, (c) => String.fromCharCode(c.charCodeAt(0) + (c.toLowerCase() <= "m" ? 13 : -13))));
});
add("caesar", "TEXT-TOOLS", "Shift Latin letters by a number from 1 to 25", async (ctx) => {
  const [shiftRaw, ...parts] = arg(ctx).split(/\s+/);
  const shift = Number(shiftRaw), s = parts.join(" ");
  if (!Number.isInteger(shift) || shift < 1 || shift > 25 || !s) return send(ctx, "ব্যবহার: .caesar 3 <text>");
  return send(ctx, s.replace(/[a-z]/gi, (c) => String.fromCharCode((c.charCodeAt(0) - (c <= "Z" ? 65 : 97) + shift) % 26 + (c <= "Z" ? 65 : 97))));
});
add("binarytext", "TEXT-TOOLS", "Encode text as UTF-8 binary bytes", async (ctx) => {
  const s = arg(ctx); if (!s) return send(ctx, "ব্যবহার: .binarytext <text>");
  return send(ctx, [...Buffer.from(s, "utf8")].map((b) => b.toString(2).padStart(8, "0")).join(" "));
});
add("unbinary", "TEXT-TOOLS", "Decode space-separated UTF-8 binary bytes", async (ctx) => {
  const tokens = arg(ctx).split(/\s+/);
  if (!tokens.length || tokens.some((v) => !/^[01]{8}$/.test(v))) return send(ctx, "ব্যবহার: .unbinary 01001000 01101001");
  return send(ctx, Buffer.from(tokens.map((v) => parseInt(v, 2))).toString("utf8"));
});
add("temperature", "CONVERTER", "Convert Celsius and Fahrenheit", async (ctx) => {
  const [n, unit] = arg(ctx).toLowerCase().split(/\s+/).map((v, i) => i ? v : Number(v));
  if (!Number.isFinite(n) || !["c", "f"].includes(unit)) return send(ctx, "ব্যবহার: .temperature 25 c অথবা .temperature 77 f");
  return send(ctx, unit === "c" ? n + "°C = " + (n * 9 / 5 + 32).toFixed(2) + "°F" : n + "°F = " + ((n - 32) * 5 / 9).toFixed(2) + "°C");
});
add("kmconvert", "CONVERTER", "Convert kilometres to miles and metres", async (ctx) => {
  const n = Number(arg(ctx)); if (!Number.isFinite(n) || n < 0) return send(ctx, "ব্যবহার: .kmconvert <kilometres>");
  return send(ctx, n + " km = " + (n * .621371).toFixed(3) + " miles = " + (n * 1000).toFixed(2) + " metres");
});
add("kgconvert", "CONVERTER", "Convert kilograms to pounds and grams", async (ctx) => {
  const n = Number(arg(ctx)); if (!Number.isFinite(n) || n < 0) return send(ctx, "ব্যবহার: .kgconvert <kg>");
  return send(ctx, n + " kg = " + (n * 2.20462).toFixed(3) + " lb = " + (n * 1000).toFixed(1) + " g");
});
add("randomhex", "TOOLS", "Generate a random hexadecimal color", async (ctx) => {
  const value = Math.floor(Math.random() * 0x1000000).toString(16).padStart(6, "0").toUpperCase();
  return send(ctx, "🎨 #" + value);
});
add("jsoncheck", "TOOLS", "Validate JSON and show its top-level type", async (ctx) => {
  try { const value = JSON.parse(arg(ctx)); return send(ctx, "✅ Valid JSON\nType: " + (Array.isArray(value) ? "array" : value === null ? "null" : typeof value)); }
  catch { return send(ctx, "❌ Invalid JSON. Usage: .jsoncheck <json>"); }
});
add("wordfrequency", "TEXT-TOOLS", "Count repeated words in supplied text", async (ctx) => {
  const s = arg(ctx); if (!s) return send(ctx, "ব্যবহার: .wordfrequency <text>");
  const counts = new Map();
  for (const word of s.toLocaleLowerCase().match(/[\p{L}\p{N}]+/gu) || []) counts.set(word, (counts.get(word) || 0) + 1);
  return send(ctx, [...counts].sort((a, b) => b[1] - a[1]).slice(0, 20).map(([w, n]) => w + ": " + n).join("\n"));
});
add("domaincheck", "NETWORK-TOOLS", "Check public DNS records for a domain", async (ctx) => {
  const domain = arg(ctx).toLowerCase().replace(/^https?:\/\//, "").split(/[/:?#]/)[0];
  if (!domain || domain.length > 253 || !/^(?=.{1,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(domain)) return send(ctx, "ব্যবহার: .domaincheck example.com");
  try {
    const { resolve4 } = await import("node:dns/promises");
    const records = await resolve4(domain);
    return send(ctx, "🌐 DNS A records for " + domain + "\n" + records.join("\n"));
  } catch { return send(ctx, "এই domain-এর IPv4 DNS record পাওয়া যায়নি।"); }
});

// ─── FUN ──────────────────────────────────────────────────────────────────────
add("ship", "FUN-X", "Create a playful compatibility score for two names", async (ctx) => {
  const names = arg(ctx).split(/[|,]/).map((v) => v.trim()).filter(Boolean);
  if (names.length !== 2) return send(ctx, "ব্যবহার: .ship নাম ১ | নাম ২");
  const score = (names[0].length * 17 + names[1].length * 23 + [...(names[0] + names[1])].reduce((a, c) => a + c.codePointAt(0), 0)) % 101;
  return send(ctx, "💫 " + names[0] + " + " + names[1] + "\nFun score: " + score + "%\nশুধুই মজার জন্য—বাস্তব compatibility test নয়।");
});
add("match", "FUN-X", "Generate a playful random match score", async (ctx) => {
  const name = arg(ctx) || "You";
  return send(ctx, "💞 " + name.slice(0, 60) + " — fun score: " + Math.floor(Math.random() * 101) + "%\nশুধুই মজা!");
});
add("fliptext", "FUN-X", "Flip supported characters in text", async (ctx) => {
  const s = arg(ctx); if (!s) return send(ctx, "ব্যবহার: .fliptext <text>");
  const map = { a:"ɐ",b:"q",c:"ɔ",d:"p",e:"ǝ",f:"ɟ",g:"ƃ",h:"ɥ",i:"ᴉ",j:"ɾ",k:"ʞ",l:"ן",m:"ɯ",n:"u",r:"ɹ",t:"ʇ",v:"ʌ",w:"ʍ",y:"ʎ","?":"¿","!":"¡","(" :")",")":"(" };
  return send(ctx, [...s].reverse().map((c) => map[c.toLowerCase()] || c).join(""));
});
add("mock", "FUN-X", "Convert text to alternating letter case", async (ctx) => {
  const s = arg(ctx); if (!s) return send(ctx, "ব্যবহার: .mock <text>");
  let i = 0; return send(ctx, [...s].map((c) => /[a-z]/i.test(c) ? (i++ % 2 ? c.toLowerCase() : c.toUpperCase()) : c).join(""));
});
add("clap", "FUN-X", "Add clapping separators between words", async (ctx) => {
  const s = arg(ctx); if (!s) return send(ctx, "ব্যবহার: .clap <text>");
  return send(ctx, s.split(/\s+/).join(" 👏 "));
});
add("shrug", "FUN-X", "Send a shrug text", async (ctx) => send(ctx, (arg(ctx) || "কী আর করা যায়") + " ¯\\_(ツ)_/¯"));
add("tableflip", "FUN-X", "Send a playful table-flip text", async (ctx) => send(ctx, "(╯°□°)╯︵ ┻━┻"));
add("randomemoji", "FUN-X", "Pick a random emoji", async (ctx) => send(ctx, ["🔥","🌙","⚡","🦋","🎯","💎","🌸","🚀","🎧","🍀","🧩","🪄"][Math.floor(Math.random() * 12)]));
add("fortune", "FUN-X", "Give a positive fortune-style message", async (ctx) => send(ctx, ["আজ শেখা ছোট একটি বিষয় কাল বড় কাজে লাগবে।","ধৈর্য ধরে এগোলে ভালো সুযোগ তৈরি হবে।","একটি সুন্দর ব্যবহার কারও দিন ভালো করতে পারে।","পরিকল্পনা করে শুরু করো—ধীরে ধীরে এগিয়ে যাবে।"][Math.floor(Math.random() * 4)]));
add("yesno", "FUN-X", "Give a random yes/no answer for fun", async (ctx) => {
  if (!arg(ctx)) return send(ctx, "ব্যবহার: .yesno <question>");
  return send(ctx, ["হ্যাঁ ✅","না ❌","হতে পারে 🤔"][Math.floor(Math.random() * 3)] + "\nশুধুই মজার উত্তর—গুরুত্বপূর্ণ সিদ্ধান্তে ব্যবহার কোরো না।");
});

// ─── MEDIA INFORMATION ────────────────────────────────────────────────────────
for (const [name, key, label] of [
  ["fileinfo", "documentMessage", "Document"],
  ["imageinfo", "imageMessage", "Image"],
  ["audioinfo", "audioMessage", "Audio"],
  ["videoinfo", "videoMessage", "Video"],
  ["stickerinfo", "stickerMessage", "Sticker"]
]) {
  add(name, "MEDIA-TOOLS", "Read metadata from a replied " + label.toLowerCase(), async (ctx) => {
    const q = quotedInfo(ctx).quotedMessage || {};
    const item = q[key];
    if (!item) return send(ctx, label + " message-এ reply দিয়ে ." + name + " লিখুন।");
    return send(ctx, "📦 " + label.toUpperCase() + " INFO\nMIME: " + (item.mimetype || "Unknown") + "\nSize: " + (item.fileLength ? item.fileLength + " bytes" : "Not provided") + "\nCaption/name: " + (item.caption || item.fileName || "Not provided"));
  });
}

// ─── GITHUB ARCHIVE DOWNLOADS (PUBLIC REPOSITORIES ONLY) ──────────────────────
async function sendGitHubArchive(ctx, owner, repo, branch) {
  if (!/^[A-Za-z0-9_.-]{1,100}$/.test(owner) || !/^[A-Za-z0-9_.-]{1,100}$/.test(repo) || !/^[A-Za-z0-9_.\/-]{1,150}$/.test(branch) || branch.includes("..")) {
    return send(ctx, "GitHub owner/repo/branch format সঠিক নয়।");
  }
  const api = "https://api.github.com/repos/" + encodeURIComponent(owner) + "/" + encodeURIComponent(repo);
  const metaResponse = await fetch(api, { headers: { "Accept": "application/vnd.github+json", "User-Agent": "RAFSAN-X-3.0" }, signal: AbortSignal.timeout(12000) });
  if (!metaResponse.ok) return send(ctx, "Repository পাওয়া যায়নি, private, অথবা GitHub request limit শেষ।");
  const meta = await metaResponse.json();
  if (meta.private) return send(ctx, "🔒 Private repository download সমর্থিত নয়।");
  const selectedBranch = branch || meta.default_branch;
  const archiveUrl = "https://codeload.github.com/" + encodeURIComponent(owner) + "/" + encodeURIComponent(repo) + "/zip/refs/heads/" + selectedBranch.split("/").map(encodeURIComponent).join("/");
  const response = await fetch(archiveUrl, { headers: { "User-Agent": "RAFSAN-X-3.0" }, signal: AbortSignal.timeout(25000) });
  if (!response.ok || !response.body) return send(ctx, "GitHub archive download ব্যর্থ হয়েছে। Branch-এর নাম যাচাই করুন।");
  const reader = response.body.getReader();
  const chunks = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > 12 * 1024 * 1024) {
      await reader.cancel();
      return send(ctx, "Archive 12 MB-এর বেশি। এই bot command-এর download limit 12 MB।");
    }
    chunks.push(Buffer.from(value));
  }
  const archive = Buffer.concat(chunks);
  const filename = (owner + "-" + repo + "-" + selectedBranch.replace(/[^A-Za-z0-9_-]/g, "_")).slice(0, 90) + ".zip";
  return ctx.sock.sendMessage(ctx.chat, { document: archive, mimetype: "application/zip", fileName: filename, caption: "📦 GitHub public repository archive\n" + owner + "/" + repo + "\nBranch: " + selectedBranch + "\n⚠️ Downloaded source code চালানোর আগে নিজে review করুন।" }, { quoted: ctx.message });
}
add("gitclone1", "GITHUB", "Download a public GitHub repository ZIP using owner/repo", async (ctx) => {
  const [full, ...rest] = arg(ctx).split(/\s+/);
  const match = /^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)$/.exec(full || "");
  if (!match || rest.length) return send(ctx, "ব্যবহার: .gitclone1 owner/repository");
  return sendGitHubArchive(ctx, match[1], match[2], "");
});
add("gitclone2", "GITHUB", "Download a public GitHub repository branch ZIP", async (ctx) => {
  const [full, branch, ...rest] = arg(ctx).split(/\s+/);
  const match = /^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)$/.exec(full || "");
  if (!match || !branch || rest.length) return send(ctx, "ব্যবহার: .gitclone2 owner/repository branch");
  return sendGitHubArchive(ctx, match[1], match[2], branch);
});
add("gitclone3", "GITHUB", "Download a public GitHub repository from its URL", async (ctx) => {
  let url;
  try { url = new URL(arg(ctx)); } catch { return send(ctx, "ব্যবহার: .gitclone3 https://github.com/owner/repository"); }
  if (url.hostname !== "github.com" || !["https:", "http:"].includes(url.protocol)) return send(ctx, "শুধু github.com repository URL সমর্থিত।");
  const parts = url.pathname.split("/").filter(Boolean);
  if (parts.length < 2 || parts.length > 4 || parts[2] && parts[2] !== "tree") return send(ctx, "ব্যবহার: .gitclone3 https://github.com/owner/repository অথবা /tree/branch");
  return sendGitHubArchive(ctx, parts[0], parts[1].replace(/\.git$/, ""), parts[2] === "tree" ? parts.slice(3).join("/") : "");
});
