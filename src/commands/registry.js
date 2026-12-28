const commands = new Map();

export function registerCommand(command) {
  if (!command?.name || typeof command.execute !== "function") {
    throw new TypeError("A command needs a name and execute function.");
  }
  const names = [command.name, ...(command.aliases || [])].map((name) => String(name).toLowerCase());
  for (const name of names) {
    if (commands.has(name)) throw new Error("Duplicate command or alias: " + name);
    commands.set(name, command);
  }
}

export function getCommand(name) {
  return commands.get(String(name || "").toLowerCase());
}

export function listCommands() {
  return [...new Set(commands.values())].sort((a, b) =>
    a.category.localeCompare(b.category) || a.name.localeCompare(b.name)
  );
}

export function getCommandCount() {
  return listCommands().length;
}
