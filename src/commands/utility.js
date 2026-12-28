import { registerCommand } from "./registry.js";
import { config } from "../config.js";

const reply = (ctx, value) => ctx.sock.sendMessage(ctx.chat, { text: value }, { quoted: ctx.message });
const add = (name, category, description, execute, aliases = []) =>
  registerCommand({ name, category, description, execute, aliases });

const quotes = [
  "Small steps every day create big changes.",
  "Speak kindly; you never know what someone is carrying.",
  "Be patient with progress. Good things take time.",
  "Honesty builds trust; consistency keeps it."
];

const riddles = [
  { q: "What has keys but cannot open locks?", a: "A piano." },
  { q: "What gets wetter the more it dries?", a: "A towel." },
  { q: "What has a face and two hands but no arms or legs?", a: "A clock." }
];

add("time", "UTILITY", "Show current Bangladesh time", async (ctx) => {
  const now = new Intl.DateTimeFormat("en-BD", { timeZone: config.timezone, dateStyle: "full", timeStyle: "long" }).format(new Date());
  return reply(ctx, "🕒 " + now);
});
add("date", "UTILITY", "Show today's date", async (ctx) => {
  const today = new Intl.DateTimeFormat("en-BD", { timeZone: config.timezone, dateStyle: "full" }).format(new Date());
  return reply(ctx, "📅 " + today);
});
add("coinflip", "GAMES", "Flip a coin", async (ctx) => reply(ctx, Math.random() < 0.5 ? "🪙 Heads!" : "🪙 Tails!"), ["flip"]);
add("dice", "GAMES", "Roll a six-sided dice", async (ctx) => reply(ctx, "🎲 You rolled: " + (1 + Math.floor(Math.random() * 6))));
add("quote", "QUOTES", "Get a short positive quote", async (ctx) => reply(ctx, "💬 " + quotes[Math.floor(Math.random() * quotes.length)]));
add("riddle", "GAMES", "Get a simple riddle", async (ctx) => {
  const item = riddles[Math.floor(Math.random() * riddles.length)];
  await ctx.store.set("lastRiddle", item);
  return reply(ctx, "🧩 " + item.q + "\nAnswer: .answer <your answer>");
});
add("answer", "GAMES", "Check your last riddle answer", async (ctx) => {
  const item = ctx.store.get("lastRiddle");
  if (!item) return reply(ctx, "First ask for a riddle using .riddle");
  const guess = String(ctx.rawArgs || "").trim().toLowerCase();
  if (!guess) return reply(ctx, "Usage: .answer <your answer>");
  const correct = item.a.toLowerCase().replace(/[.!?]/g, "");
  if (guess === correct || correct.includes(guess) && guess.length >= 4) {
    await ctx.store.set("lastRiddle", null);
    return reply(ctx, "✅ Correct! Well done.");
  }
  return reply(ctx, "Not quite. Try again, or ask .riddle for a new one.");
});
add("reverse", "TOOLS", "Reverse supplied text", async (ctx) => {
  const value = String(ctx.rawArgs || "");
  if (!value) return reply(ctx, "Usage: .reverse <text>");
  return reply(ctx, [...value].reverse().join(""));
});
add("uppercase", "TOOLS", "Convert text to uppercase", async (ctx) => {
  const value = String(ctx.rawArgs || "");
  if (!value) return reply(ctx, "Usage: .uppercase <text>");
  return reply(ctx, value.toLocaleUpperCase());
});
add("lowercase", "TOOLS", "Convert text to lowercase", async (ctx) => {
  const value = String(ctx.rawArgs || "");
  if (!value) return reply(ctx, "Usage: .lowercase <text>");
  return reply(ctx, value.toLocaleLowerCase());
});
add("wordcount", "TOOLS", "Count words and characters", async (ctx) => {
  const value = String(ctx.rawArgs || "").trim();
  if (!value) return reply(ctx, "Usage: .wordcount <text>");
  const words = value.split(/\s+/).filter(Boolean).length;
  return reply(ctx, `📝 Words: ${words}\nCharacters: ${[...value].length}`);
});
