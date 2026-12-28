import { config, validateConfig } from "./config.js";
import { listCommands } from "./commands/registry.js";
import "./commands/core.js";
import { renderMenu } from "./menu/renderer.js";
import { startWhatsApp } from "./whatsapp/connection.js";

for (const warning of validateConfig()) console.warn(`[CONFIG] ${warning}`);

if (process.argv.includes("--menu")) {
  console.log(renderMenu());
} else {
  console.log(`⚡ ${config.botName} starting...`);
  console.log(`Registered commands: ${listCommands().length}`);
  startWhatsApp().catch((error) => {
    console.error("WhatsApp startup failed:", error);
    process.exitCode = 1;
  });
}
