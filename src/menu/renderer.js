import { config } from "../config.js";
import { commandCatalog, getCategories } from "./catalog.js";

const clean = (value) => String(value ?? "").replace(/[\r\n]/g, " ").trim();

export function renderMenu({ commands = commandCatalog, now = new Date() } = {}) {
  const date = new Intl.DateTimeFormat("en-GB", {
    timeZone: config.timezone,
    dateStyle: "medium",
    timeStyle: "short"
  }).format(now);

  const lines = [
    "╭━━━━━━━━━━━━━━━━━━━━━━━━━━━━╮",
    `┃   ⚡ ${clean(config.botName)} ⚡`,
    "┃      NEXT-GENERATION BOT",
    "┣━━━━━━━━━━━━━━━━━━━━━━━━━━━━┫",
    `┃ 👑 OWNER   : ${clean(config.ownerName)}`,
    `┃ 🛡️ ADMIN   : ${clean(config.adminName)}`,
    `┃ 🔧 PREFIX  : ${clean(config.prefix)}`,
    `┃ 📦 COMMANDS: ${commands.length}`,
    `┃ 🕒 TIME    : ${date}`,
    "┣━━━━━━━━━━━━━━━━━━━━━━━━━━━━┫"
  ];

  for (const [category, entries] of getCategories(commands)) {
    lines.push(`┃ ✦ ${clean(category)}`);
    for (const entry of entries) {
      lines.push(`┃   • ${clean(config.prefix)}${clean(entry.name)} — ${clean(entry.description)}`);
    }
    lines.push("┣━━━━━━━━━━━━━━━━━━━━━━━━━━━━┫");
  }

  lines.push(
    "┃  FAST • STABLE • MODULAR",
    "╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯",
    "⚙️ RAFSAN-X 3.0 | Menu engine preview"
  );
  return lines.join("\n");
}
