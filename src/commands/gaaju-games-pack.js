import { registerCommand } from "./registry.js";

const add = (name, description, execute, aliases = []) =>
  registerCommand({ name, category: "GAMES", description, execute, aliases });
const send = (ctx, text, extra = {}) =>
  ctx.sock.sendMessage(ctx.chat, { text: String(text), ...extra }, { quoted: ctx.message });
const pendingTrivia = new Map();
const categories = {
  general: 9, books: 10, film: 11, music: 12, television: 14, games: 15,
  nature: 17, science: 17, computers: 18, math: 19, sports: 21,
  geography: 22, history: 23, art: 25, animals: 27, vehicles: 28,
  comics: 29, anime: 31, cartoon: 32
};
const decode = (value) => String(value || "").replace(/&amp;/g, "&").replace(/&lt;/g, "<")
  .replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#039;/g, "'")
  .replace(/&ldquo;/g, '"').replace(/&rdquo;/g, '"');
const shuffle = (items) => {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
};

add("rps", "Play rock-paper-scissors against the bot", async (ctx) => {
  const choice = String(ctx.args[0] || "").toLowerCase();
  const choices = ["rock", "paper", "scissors"];
  const emoji = { rock: "🪨", paper: "📄", scissors: "✂️" };
  if (!choices.includes(choice)) return send(ctx, "✂️ ROCK • PAPER • SCISSORS\nUsage: .rps rock | paper | scissors");
  const bot = choices[Math.floor(Math.random() * choices.length)];
  const result = choice === bot ? "🤝 Draw!" :
    ({ rock: "scissors", paper: "rock", scissors: "paper" }[choice] === bot ? "🏆 You win!" : "🤖 Bot wins!");
  return send(ctx, "✂️ ROCK • PAPER • SCISSORS\nYou: " + emoji[choice] + " " + choice +
    "\nBot: " + emoji[bot] + " " + bot + "\n\n" + result);
}, ["rockpaperscissors", "roshambo"]);

add("trivia", "Start a multiple-choice trivia question", async (ctx) => {
  if (pendingTrivia.has(ctx.chat)) return send(ctx, "A trivia question is already active. Answer with .triviaanswer A/B/C/D or use .triviaend.");
  const category = String(ctx.rawArgs || "").trim().toLowerCase();
  if (category && !Object.hasOwn(categories, category)) {
    return send(ctx, "Category options: general, books, film, music, games, science, computers, math, sports, geography, history, art, animals, anime.");
  }
  try {
    const url = "https://opentdb.com/api.php?amount=1&type=multiple" +
      (category ? "&category=" + categories[category] : "");
    const response = await fetch(url, { signal: AbortSignal.timeout(12000) });
    if (!response.ok) throw new Error("Trivia service HTTP " + response.status);
    const data = await response.json();
    const item = data.results?.[0];
    if (!item) throw new Error("No question returned");
    const correct = decode(item.correct_answer);
    const answers = shuffle([correct, ...item.incorrect_answers.map(decode)]);
    const correctLetter = ["A", "B", "C", "D"][answers.indexOf(correct)];
    const letters = ["A", "B", "C", "D"];
    const question = {
      answer: correctLetter,
      correct,
      timer: null
    };
    question.timer = setTimeout(() => {
      if (pendingTrivia.get(ctx.chat) === question) {
        pendingTrivia.delete(ctx.chat);
        ctx.sock.sendMessage(ctx.chat, { text: "⏰ Time is up! Correct answer: " + correctLetter + ") " + correct }).catch(() => {});
      }
    }, 60000);
    pendingTrivia.set(ctx.chat, question);
    return send(ctx, "🧠 TRIVIA • " + decode(item.category) + " • " + item.difficulty.toUpperCase() +
      "\n\n" + decode(item.question) + "\n\n" +
      answers.map((answer, i) => letters[i] + ") " + answer).join("\n") +
      "\n\nReply with .triviaanswer A/B/C/D.\nSkip: .triviaend");
  } catch {
    return send(ctx, "❌ Trivia service is temporarily unavailable. Try again later.");
  }
}, ["quiz"]);

add("triviaanswer", "Answer the active trivia question", async (ctx) => {
  const game = pendingTrivia.get(ctx.chat);
  if (!game) return send(ctx, "No active trivia question. Start one with .trivia.");
  const answer = String(ctx.args[0] || "").toUpperCase();
  if (!["A", "B", "C", "D"].includes(answer)) return send(ctx, "Usage: .triviaanswer A/B/C/D");
  clearTimeout(game.timer);
  pendingTrivia.delete(ctx.chat);
  return send(ctx, answer === game.answer ? "✅ Correct! Well done." :
    "❌ Not quite. Correct answer: " + game.answer + ") " + game.correct);
}, ["ta"]);

add("triviaend", "Skip the active trivia question", async (ctx) => {
  const game = pendingTrivia.get(ctx.chat);
  if (!game) return send(ctx, "No active trivia question.");
  clearTimeout(game.timer);
  pendingTrivia.delete(ctx.chat);
  return send(ctx, "⏭️ Trivia skipped. Correct answer: " + game.answer + ") " + game.correct);
}, ["skipquiz"]);
