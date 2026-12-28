import { config } from "../config.js";
import { listCommands } from "../commands/registry.js";
import "../commands/core.js";

const clean = (value) => String(value ?? "").replace(/[\r\n]/g, " ").trim();

export function renderMenu({ commands = listCommands(), now = new Date() } = {}) {
  const date = new Intl.DateTimeFormat("en-GB", {
    timeZone: config.timezone,
    dateStyle: "medium",
    timeStyle: "short"
  }).format(now);
  const groups = new Map();
  for (const item of commands) {
    if (!groups.has(item.category)) groups.set(item.category, []);
    groups.get(item.category).push(item);
  }
  const lines = [
    "╭━━〔 ⚡ RAFSAN-X 3.0 ⚡ 〕━━╮",
    `┃ 👑 Owner : ${clean(config.ownerName)}`,
    `┃ 🛡️ Admin : ${clean(config.adminName)}`,
    `┃ 🔧 Prefix: ${clean(config.prefix)}`,
    `┃ 📦 Commands: ${commands.length}`,
    `┃ 🕒 Time: ${date}`,
    "┣━━━━━━━━━━━━━━━━━━━━━━━┫"
  ];
  for (const [category, entries] of groups) {
    lines.push(`┃ ✦ ${clean(category)}`);
    for (const entry of entries) {
      lines.push(`┃   • ${clean(config.prefix)}${clean(entry.name)} — ${clean(entry.description)}`);
    }
    lines.push("┣━━━━━━━━━━━━━━━━━━━━━━━┫");
  }
  lines.push("┃ FAST • STABLE • SECURE", "╰━━━━━━━━━━━━━━━━━━━━━━━╯");
  return lines.join("\\n");
}
