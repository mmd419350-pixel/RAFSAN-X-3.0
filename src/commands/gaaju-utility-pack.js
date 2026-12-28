import { registerCommand } from "./registry.js";
import { randomUUID } from "node:crypto";

const add = (name, category, description, execute, aliases = []) =>
  registerCommand({ name, category, description, execute, aliases });
const arg = (ctx) => String(ctx.rawArgs || "").trim();
const send = (ctx, text, extra = {}) =>
  ctx.sock.sendMessage(ctx.chat, { text: String(text).slice(0, 3500), ...extra }, { quoted: ctx.message });

const currencySymbols = {
  usd: "$", eur: "€", gbp: "£", jpy: "¥", cny: "¥", inr: "₹",
  bdt: "৳", cad: "CA$", aud: "A$", aed: "د.إ", sar: "﷼", pkr: "₨"
};
const popularCurrencies = ["bdt", "usd", "eur", "gbp", "inr", "pkr", "sar", "aed", "jpy", "cny", "cad", "aud"];

async function fetchJson(url, timeout = 12000) {
  const response = await fetch(url, {
    headers: { "user-agent": "RAFSAN-X-3.0", accept: "application/json" },
    signal: AbortSignal.timeout(timeout)
  });
  if (!response.ok) throw new Error("Service returned HTTP " + response.status);
  return response.json();
}
function formatAmount(value) {
  return Number(value).toLocaleString("en-US", { maximumFractionDigits: 5 });
}
function getQuotedText(ctx) {
  const q = ctx.message?.message?.extendedTextMessage?.contextInfo?.quotedMessage || {};
  return q.conversation || q.extendedTextMessage?.text ||
    q.imageMessage?.caption || q.videoMessage?.caption || "";
}

add("currency", "FINANCE-TOOLS", "Convert an amount between currencies", async (ctx) => {
  const [amountText, fromText, toText] = arg(ctx).split(/\s+/);
  const amount = Number(amountText);
  const from = String(fromText || "").toLowerCase();
  const to = String(toText || "").toLowerCase();
  if (!Number.isFinite(amount) || amount <= 0 || amount > 1e12 ||
      !/^[a-z]{3}$/.test(from) || !/^[a-z]{3}$/.test(to)) {
    return send(ctx, "💱 Usage: .currency <amount> <from> <to>\nExample: .currency 100 USD BDT");
  }
  try {
    const data = await fetchJson("https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/" + from + ".json");
    const rate = Number(data?.[from]?.[to]);
    if (!Number.isFinite(rate) || rate <= 0) return send(ctx, "Unknown currency code. Use a valid 3-letter ISO code.");
    return send(ctx, "💱 CURRENCY CONVERTER\n" +
      (currencySymbols[from] || from.toUpperCase()) + " " + formatAmount(amount) + " " + from.toUpperCase() +
      " = " + (currencySymbols[to] || to.toUpperCase()) + " " + formatAmount(amount * rate) + " " + to.toUpperCase() +
      "\nRate: 1 " + from.toUpperCase() + " = " + formatAmount(rate) + " " + to.toUpperCase() +
      "\nSource: public exchange-rate feed. Rates may be delayed.");
  } catch {
    return send(ctx, "❌ Exchange-rate service is temporarily unavailable.");
  }
}, ["convert", "forex", "fx"]);

add("rates", "FINANCE-TOOLS", "Show common exchange rates for a base currency", async (ctx) => {
  const base = (arg(ctx) || "usd").toLowerCase();
  if (!/^[a-z]{3}$/.test(base)) return send(ctx, "Usage: .rates <3-letter currency code>");
  try {
    const data = await fetchJson("https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/" + base + ".json");
    const rates = data?.[base];
    if (!rates) return send(ctx, "Currency code not found.");
    const lines = popularCurrencies.filter((code) => code !== base && Number.isFinite(Number(rates[code])))
      .map((code) => "1 " + base.toUpperCase() + " = " + formatAmount(rates[code]) + " " + code.toUpperCase());
    return send(ctx, "📊 EXCHANGE RATES • " + base.toUpperCase() + "\n" + (lines.join("\n") || "No common rates returned.") +
      "\n\nRates may be delayed; verify before making financial decisions.");
  } catch {
    return send(ctx, "❌ Exchange-rate service is temporarily unavailable.");
  }
});

add("qr", "MEDIA-TOOLS", "Generate a QR image from text or a URL", async (ctx) => {
  const value = arg(ctx) || getQuotedText(ctx).trim();
  if (!value || value.length > 1200) return send(ctx, "📷 Usage: .qr <text or URL> (max 1200 characters). You can also reply to a text message with .qr");
  try {
    const url = "https://api.qrserver.com/v1/create-qr-code/?size=500x500&margin=18&data=" + encodeURIComponent(value);
    const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error("QR service HTTP " + response.status);
    const type = response.headers.get("content-type") || "";
    if (!type.startsWith("image/")) throw new Error("QR service did not return an image");
    const bytes = Buffer.from(await response.arrayBuffer());
    if (!bytes.length || bytes.length > 2 * 1024 * 1024) throw new Error("Invalid QR image size");
    return ctx.sock.sendMessage(ctx.chat, {
      image: bytes,
      caption: "📷 QR CODE READY\nContent: " + value.slice(0, 100) + (value.length > 100 ? "…" : "")
    }, { quoted: ctx.message });
  } catch {
    return send(ctx, "❌ QR generator is temporarily unavailable.");
  }
}, ["qrcode", "genqr"]);

const languageNames = {
  english: "en", bengali: "bn", bangla: "bn", arabic: "ar", hindi: "hi",
  urdu: "ur", french: "fr", spanish: "es", german: "de", japanese: "ja",
  korean: "ko", chinese: "zh", russian: "ru", italian: "it", portuguese: "pt",
  turkish: "tr", tamil: "ta", indonesian: "id"
};
add("translate", "LANGUAGE", "Translate text to a selected language", async (ctx) => {
  const parts = arg(ctx).split(/\s+/);
  const targetName = (parts.shift() || "en").toLowerCase();
  const target = languageNames[targetName] || targetName;
  const input = (parts.join(" ") || getQuotedText(ctx)).trim();
  if (!/^[a-z]{2,3}$/.test(target) || !input || input.length > 450) {
    return send(ctx, "🌐 Usage: .translate <language> <text>\nExample: .translate bn Hello, how are you?\nYou can reply to a message with .translate bn");
  }
  try {
    const data = await fetchJson("https://api.mymemory.translated.net/get?q=" + encodeURIComponent(input) + "&langpair=autodetect%7C" + encodeURIComponent(target), 15000);
    const translated = String(data?.responseData?.translatedText || "").trim();
    if (!translated) throw new Error("No translation returned");
    return send(ctx, "🌐 TRANSLATION • " + target.toUpperCase() + "\n" + translated.slice(0, 2500) +
      "\n\nNote: Machine translation may contain mistakes.");
  } catch {
    return send(ctx, "❌ Translation service is temporarily unavailable or the text is too long.");
  }
}, ["tr", "trans"]);

const reminders = new Map();
const reminderCount = new Map();
const parseDelay = (value) => {
  const match = String(value || "").match(/^(\d{1,4})(s|m|h|d)$/i);
  if (!match) return null;
  const n = Number(match[1]);
  const unit = match[2].toLowerCase();
  const ms = n * ({ s: 1000, m: 60000, h: 3600000, d: 86400000 }[unit]);
  if (unit === "s" && n < 10) return null;
  if (ms > 7 * 86400000) return null;
  return ms;
};
add("remind", "REMINDERS", "Set a private reminder", async (ctx) => {
  const [when, ...words] = arg(ctx).split(/\s+/);
  const delay = parseDelay(when);
  const message = words.join(" ").trim();
  if (!delay || !message || message.length > 300) {
    return send(ctx, "⏰ Usage: .remind <time> <message>\nExamples: .remind 30m Call home | .remind 2h Study\nTime: 10s–7d. Reminders run while the bot stays online.");
  }
  const ownerKey = ctx.sender;
  const count = reminderCount.get(ownerKey) || 0;
  if (count >= 5) return send(ctx, "You can have up to 5 active reminders.");
  const id = randomUUID().slice(0, 6).toUpperCase();
  const target = ctx.senderJid;
  const timer = setTimeout(async () => {
    reminders.delete(id);
    reminderCount.set(ownerKey, Math.max(0, (reminderCount.get(ownerKey) || 1) - 1));
    try {
      await ctx.sock.sendMessage(target, { text: "⏰ REMINDER\n" + message + "\nID: " + id });
    } catch {}
  }, delay);
  reminders.set(id, { timer, ownerKey, target, message, dueAt: Date.now() + delay });
  reminderCount.set(ownerKey, count + 1);
  return send(ctx, "✅ Reminder set.\nID: " + id + "\nAfter: " + when + "\nMessage: " + message +
    "\n\nUse .reminders to list or .cancelremind " + id + " to cancel.");
}, ["reminder", "remindme"]);

add("reminders", "REMINDERS", "List your active reminders", async (ctx) => {
  const own = [...reminders.entries()].filter(([, item]) => item.ownerKey === ctx.sender);
  if (!own.length) return send(ctx, "You have no active reminders.");
  return send(ctx, "⏰ YOUR ACTIVE REMINDERS\n" + own.map(([id, item], i) =>
    (i + 1) + ". " + id + " — " + item.message + " (" + Math.max(0, Math.ceil((item.dueAt - Date.now()) / 60000)) + " min left)"
  ).join("\n"));
});

add("cancelremind", "REMINDERS", "Cancel one of your active reminders", async (ctx) => {
  const id = arg(ctx).toUpperCase();
  const item = reminders.get(id);
  if (!item || item.ownerKey !== ctx.sender) return send(ctx, "Reminder not found. Use .reminders to see your IDs.");
  clearTimeout(item.timer);
  reminders.delete(id);
  reminderCount.set(ctx.sender, Math.max(0, (reminderCount.get(ctx.sender) || 1) - 1));
  return send(ctx, "🗑️ Reminder " + id + " cancelled.");
}, ["delremind"]);
