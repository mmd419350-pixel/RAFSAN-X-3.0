import { registerCommand } from "./registry.js";

const send = (ctx, text) => ctx.sock.sendMessage(ctx.chat, { text: String(text).slice(0, 3500) }, { quoted: ctx.message });
registerCommand({
  name: "npm",
  aliases: ["npminfo", "npmsearch", "package"],
  category: "DEVELOPER-TOOLS",
  description: "Look up public npm package metadata",
  async execute(ctx) {
    const name = String(ctx.rawArgs || "").trim();
    if (!name || name.length > 214 || !/^(?:@[a-z0-9._-]+\/)?[a-z0-9._-]+$/i.test(name)) {
      return send(ctx, "📦 Usage: .npm <package-name>\nExample: .npm express\nScoped example: .npm @whiskeysockets/baileys");
    }
    try {
      const response = await fetch("https://registry.npmjs.org/" + encodeURIComponent(name).replace("%2F", "/"), {
        headers: { accept: "application/json", "user-agent": "RAFSAN-X-3.0" },
        signal: AbortSignal.timeout(12000)
      });
      if (response.status === 404) return send(ctx, "❌ npm package not found: " + name);
      if (!response.ok) throw new Error("npm registry HTTP " + response.status);
      const data = await response.json();
      const version = data["dist-tags"]?.latest || "unknown";
      const current = data.versions?.[version] || {};
      const repository = typeof current.repository === "string" ? current.repository : current.repository?.url;
      return send(ctx,
        "📦 NPM PACKAGE\n" +
        "Name: " + (data.name || name) + "\n" +
        "Latest: " + version + "\n" +
        "Description: " + (data.description || current.description || "Not provided") + "\n" +
        "License: " + (current.license || "Not specified") + "\n" +
        "Homepage: " + (current.homepage || "Not provided") + "\n" +
        "Repository: " + (repository || "Not provided") + "\n" +
        "Registry: https://www.npmjs.com/package/" + encodeURIComponent(name).replace("%2F", "/")
      );
    } catch {
      return send(ctx, "❌ npm registry is temporarily unavailable.");
    }
  }
});
