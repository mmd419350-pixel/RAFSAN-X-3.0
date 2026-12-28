export const commandCatalog = [
  { name: "menu", category: "GENERAL", description: "Show the command menu" },
  { name: "ping", category: "GENERAL", description: "Check response status" },
  { name: "owner", category: "GENERAL", description: "Show configured owner label" },
  { name: "runtime", category: "GENERAL", description: "Show process uptime" }
];

export function getCategories(commands = commandCatalog) {
  const grouped = new Map();
  for (const command of commands) {
    const category = command.category || "OTHER";
    if (!grouped.has(category)) grouped.set(category, []);
    grouped.get(category).push(command);
  }
  return [...grouped.entries()];
}
