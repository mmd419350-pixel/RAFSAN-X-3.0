import { config, validateConfig } from "./config.js";
import { commandCatalog } from "./menu/catalog.js";
import { renderMenu } from "./menu/renderer.js";

for (const warning of validateConfig()) {
  console.warn(`[CONFIG] ${warning}`);
}

if (process.argv.includes("--menu")) {
  console.log(renderMenu());
} else {
  console.log(`${config.botName} menu engine is ready.`);
  console.log(`Registered starter commands: ${commandCatalog.length}`);
  console.log("Run npm run menu to preview the menu.");
  console.log("WhatsApp connection and command handlers are not configured yet.");
}
