import { registerCommand } from "./registry.js";

const add = (name, category, description, execute, aliases = []) =>
  registerCommand({ name, category, description, execute, aliases });
const arg = (ctx) => String(ctx.rawArgs || "").trim();
const send = (ctx, text, extra = {}) =>
  ctx.sock.sendMessage(ctx.chat, { text: String(text), ...extra }, { quoted: ctx.message });
const groupAdmin = (ctx) => ctx.isGroup && (ctx.isAdmin || ctx.isOwner);

add("grouphealth", "GROUP-TOOLS", "Show a live group health snapshot", async (ctx) => {
  if (!ctx.isGroup) return send(ctx, "গ্রুপে ব্যবহার করুন।");
  const m = await ctx.sock.groupMetadata(ctx.chat);
  const admins = m.participants.filter((p) => p.admin).length;
  const s = ctx.groupSettings || {};
  return send(ctx, [
    "╭━━〔 GROUP HEALTH 〕━━╮",
    "👥 Members: " + m.participants.length,
    "🛡️ Admins: " + admins,
    "🔗 Anti-link: " + (s.antilink ? "ON" : "OFF"),
    "🚦 Anti-spam: " + (s.antispam ? "ON" : "OFF"),
    "🌊 Anti-flood: " + (s.antiflood ? "ON" : "OFF"),
    "👋 Welcome: " + (s.welcome ? "ON" : "OFF"),
    "╰━━━━━━━━━━━━━━━━━━╯"
  ].join("\n"));
});
add("antiflood", "GROUP-PROTECT", "Toggle configurable group flood protection", async (ctx) => {
  if (!ctx.isGroup) return send(ctx, "গ্রুপে ব্যবহার করুন।");
  if (!groupAdmin(ctx)) return send(ctx, "শুধু গ্রুপ অ্যাডমিন ব্যবহার করতে পারবেন।");
  const choice = arg(ctx).toLowerCase();
  if (!["on", "off"].includes(choice)) return send(ctx, "ব্যবহার: .antiflood on/off");
  await ctx.saveGroupSetting("antiflood", choice === "on");
  return send(ctx, "🌊 Anti-flood " + choice.toUpperCase());
});
add("groupnote", "GROUP-TOOLS", "Read the saved private group note", async (ctx) => {
  if (!ctx.isGroup) return send(ctx, "গ্রুপে ব্যবহার করুন।");
  return send(ctx, ctx.store.get("groupnote:" + ctx.chat, "🗒️ কোনো group note সংরক্ষিত নেই।"));
});
add("setgroupnote", "GROUP-TOOLS", "Save or replace a group note (admins)", async (ctx) => {
  if (!ctx.isGroup || !groupAdmin(ctx)) return send(ctx, "শুধু গ্রুপ অ্যাডমিন ব্যবহার করতে পারবেন।");
  const note = arg(ctx);
  if (!note || note.length > 1500) return send(ctx, "ব্যবহার: .setgroupnote <note, max 1500 chars>");
  await ctx.store.set("groupnote:" + ctx.chat, note);
  return send(ctx, "✅ Group note saved.");
});
add("poll", "GROUP-TOOLS", "Create a native WhatsApp group poll", async (ctx) => {
  if (!ctx.isGroup) return send(ctx, "গ্রুপে ব্যবহার করুন।");
  const parts = arg(ctx).split("|").map((v) => v.trim()).filter(Boolean);
  if (parts.length < 3 || parts.length > 13) return send(ctx, "ব্যবহার: .poll প্রশ্ন | অপশন ১ | অপশন ২ (সর্বোচ্চ ১২টি অপশন)");
  const [name, ...values] = parts;
  if (name.length > 200 || values.some((v) => v.length > 100)) return send(ctx, "প্রশ্ন সর্বোচ্চ ২০০ এবং প্রতিটি অপশন ১০০ অক্ষর হতে পারবে।");
  return ctx.sock.sendMessage(ctx.chat, { poll: { name, values, selectableCount: 1 } }, { quoted: ctx.message });
});
add("choose", "FUN", "Choose one option randomly", async (ctx) => {
  const values = arg(ctx).split("|").map((v) => v.trim()).filter(Boolean);
  if (values.length < 2 || values.length > 20) return send(ctx, "ব্যবহার: .choose চা | কফি | জুস");
  return send(ctx, "🎯 My pick: " + values[Math.floor(Math.random() * values.length)]);
});
add("team", "FUN", "Split mentioned or supplied names into two teams", async (ctx) => {
  const names = arg(ctx).split(/[|,]/).map((v) => v.trim()).filter(Boolean);
  if (names.length < 2 || names.length > 30) return send(ctx, "ব্যবহার: .team নাম১, নাম২, নাম৩, নাম৪");
  for (let i = names.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [names[i], names[j]] = [names[j], names[i]]; }
  const mid = Math.ceil(names.length / 2);
  return send(ctx, "⚔️ TEAM RED\n" + names.slice(0, mid).join("\n") + "\n\n💠 TEAM BLUE\n" + names.slice(mid).join("\n"));
});
add("decision", "FUN", "Generate a playful decision prompt", async (ctx) => {
  const question = arg(ctx);
  if (!question) return send(ctx, "ব্যবহার: .decision <কোনো সহজ সিদ্ধান্ত>");
  return send(ctx, "🧭 Decision helper\nপ্রশ্ন: " + question.slice(0, 300) + "\nএকটু সুবিধা-অসুবিধা লিখে তারপর সিদ্ধান্ত নাও—এটি শুধু মজার সহায়ক, চূড়ান্ত সিদ্ধান্ত নয়।");
});
add("textborder", "TOOLS", "Wrap text in a clean Unicode frame", async (ctx) => {
  const value = arg(ctx);
  if (!value || value.length > 500) return send(ctx, "ব্যবহার: .textborder <text, max 500 chars>");
  const lines = value.split(/\r?\n/);
  const width = Math.min(60, Math.max(...lines.map((v) => [...v].length)));
  return send(ctx, "╭" + "─".repeat(width + 2) + "╮\n" + lines.map((v) => "│ " + v + " ".repeat(width - [...v].length) + " │").join("\n") + "\n╰" + "─".repeat(width + 2) + "╯");
});
add("emojimix", "FUN", "Combine two emoji as a text badge", async (ctx) => {
  const values = [...arg(ctx)];
  if (values.length < 2 || values.length > 8) return send(ctx, "ব্যবহার: .emojimix 🔥💎");
  return send(ctx, "✨ " + values.join(" + ") + " ✨\n(টেক্সট-স্টাইল emoji combo)");
});
add("hexcolor", "TOOLS", "Explain a hexadecimal color code", async (ctx) => {
  const value = arg(ctx).replace(/^#/, "");
  if (!/^[0-9a-fA-F]{6}$/.test(value)) return send(ctx, "ব্যবহার: .hexcolor #12A4FF");
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(value.slice(i, i + 2), 16));
  return send(ctx, "🎨 #" + value.toUpperCase() + "\nRGB: " + r + ", " + g + ", " + b);
});
add("passwordgen", "TOOLS", "Generate a random local password string", async (ctx) => {
  const n = Number(arg(ctx) || 16);
  if (!Number.isInteger(n) || n < 8 || n > 32) return send(ctx, "ব্যবহার: .passwordgen <8-32>");
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%";
  const bytes = (await import("node:crypto")).randomBytes(n);
  return send(ctx, "🔐 Generated locally (save it privately):\n" + [...bytes].map((b) => chars[b % chars.length]).join(""));
});
add("wordoftheday", "FUN", "Send a vocabulary word with meaning", async (ctx) => {
  const words = [["Resilience", "কঠিন অবস্থার পর আবার ঘুরে দাঁড়ানোর ক্ষমতা"], ["Curiosity", "জানার আগ্রহ"], ["Integrity", "সততা ও নৈতিক দৃঢ়তা"], ["Empathy", "অন্যের অনুভূতি বোঝার চেষ্টা"], ["Consistency", "নিয়মিতভাবে কাজ চালিয়ে যাওয়া"]];
  const [word, meaning] = words[Math.floor(Math.random() * words.length)];
  return send(ctx, "📚 WORD DROP\n" + word + "\nঅর্থ: " + meaning);
});
add("groupwelcome", "GROUP-TOOLS", "Preview the configured welcome message", async (ctx) => {
  if (!ctx.isGroup) return send(ctx, "গ্রুপে ব্যবহার করুন।");
  return send(ctx, "👋 Welcome preview\n" + ctx.store.get("welcomeText:" + ctx.chat, "Welcome to the group!"));
});
add("groupgoodbye", "GROUP-TOOLS", "Preview the configured goodbye message", async (ctx) => {
  if (!ctx.isGroup) return send(ctx, "গ্রুপে ব্যবহার করুন।");
  return send(ctx, "👋 Goodbye preview\n" + ctx.store.get("goodbyeText:" + ctx.chat, "Goodbye!"));
});
add("adminlist", "GROUP", "Show admins with a compact role summary", async (ctx) => {
  if (!ctx.isGroup) return send(ctx, "গ্রুপে ব্যবহার করুন।");
  const m = await ctx.sock.groupMetadata(ctx.chat);
  const people = m.participants.filter((p) => p.admin);
  if (!people.length) return send(ctx, "কোনো admin পাওয়া যায়নি।");
  return ctx.sock.sendMessage(ctx.chat, { text: "🛡️ ADMIN DIRECTORY\n" + people.map((p, i) => (i + 1) + ". @" + p.id.split("@")[0] + (p.admin === "superadmin" ? " 👑" : "")).join("\n"), mentions: people.map((p) => p.id) }, { quoted: ctx.message });
});
add("mediainfo", "MEDIA", "Show basic metadata for replied media", async (ctx) => {
  const q = ctx.message.message?.extendedTextMessage?.contextInfo?.quotedMessage;
  if (!q) return send(ctx, "কোনো media-তে reply দিয়ে .mediainfo লিখুন।");
  const item = q.imageMessage || q.videoMessage || q.audioMessage || q.documentMessage || q.stickerMessage;
  if (!item) return send(ctx, "সমর্থিত media পাওয়া যায়নি।");
  return send(ctx, "📦 MEDIA INFO\nType: " + (q.imageMessage ? "Image" : q.videoMessage ? "Video" : q.audioMessage ? "Audio" : q.documentMessage ? "Document" : "Sticker") + "\nMIME: " + (item.mimetype || "Unknown") + "\nSize: " + (item.fileLength ? item.fileLength + " bytes" : "Not provided") + "\nNote: This command does not download or expose private media.");
});
add("quoteformat", "TOOLS", "Format a quote with author credit", async (ctx) => {
  const [quote, author] = arg(ctx).split("|").map((v) => v.trim());
  if (!quote || quote.length > 500) return send(ctx, "ব্যবহার: .quoteformat উক্তি | লেখক");
  return send(ctx, "❝ " + quote + " ❞\n— " + (author || "Unknown"));
});
add("serverstatus", "INFO", "Show process and memory status", async (ctx) => {
  const m = process.memoryUsage();
  return send(ctx, "🖥️ RAFSAN-X SYSTEM\nNode: " + process.version + "\nPlatform: " + process.platform + "\nRAM: " + (m.rss / 1024 / 1024).toFixed(1) + " MB\nUptime: " + Math.floor(process.uptime()) + " sec");
});
add("mysettings", "INFO", "Show the current chat bot settings", async (ctx) => {
  const s = ctx.isGroup ? ctx.groupSettings || {} : {};
  return send(ctx, "⚙️ CHAT SETTINGS\nMode: " + ctx.store.get("mode", "private") + "\nPrefix: " + ctx.store.get("prefix", ".") + "\nChat: " + (ctx.isGroup ? "Group" : "Private") + "\nAnti-link: " + (s.antilink ? "ON" : "OFF") + "\nAnti-spam: " + (s.antispam ? "ON" : "OFF") + "\nAnti-flood: " + (s.antiflood ? "ON" : "OFF"));
});
