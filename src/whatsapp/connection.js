import makeWASocket, { DisconnectReason, useMultiFileAuthState } from "@whiskeysockets/baileys";
import pino from "pino";
import { config } from "../config.js";
import { JsonStore } from "../store/json-store.js";
import { getCommand } from "../commands/registry.js";
import { normalizeJid, jidNumber } from "./jid.js";
import "../commands/core.js";

const logger = pino({ level: process.env.LOG_LEVEL || "silent" });
const globalStore = await new JsonStore("data/bot.json", {
  autoreply: false,
  autoreplyText: "Thanks for your message! I'll get back to you soon.",
  mode: config.mode,
  prefix: config.prefix,
  autoreact: false,
  reactEmoji: "✨",
  keywordReplies: {}
}).load();
const groupStore = await new JsonStore("data/groups.json", {}).load();
let reconnecting = false;
let pairingRequested = false;
const recentMessages = new Map();
const slowmodeMessages = new Map();
const roleRevertGuard = new Set();

const digits = (value) => String(value || "").replace(/\D/g, "");
const normalizeJid = (jid) => String(jid || "").replace(/:\d+(?=@)/, "");
const jidNumber = (jid) => normalizeJid(jid).split("@")[0];

function extractText(message) {
  const msg = message.message || {};
  return msg.conversation || msg.extendedTextMessage?.text ||
    msg.imageMessage?.caption || msg.videoMessage?.caption ||
    msg.documentMessage?.caption || msg.buttonsResponseMessage?.selectedButtonId ||
    msg.listResponseMessage?.singleSelectReply?.selectedRowId || "";
}

async function handleIncoming(sock, message) {
  if (!message.message) return;
  const chat = message.key.remoteJid;
  const ownJid = normalizeJid(sock.user?.id);
  const isSelfChat = Boolean(chat && ownJid && normalizeJid(chat) === ownJid);
  if (message.key?.fromMe && !isSelfChat) return;
  if (!chat || chat === "status@broadcast") return;
  const isGroup = chat.endsWith("@g.us");
  const senderJid = message.key.participant || (isSelfChat ? sock.user?.id || chat : chat);
  const sender = jidNumber(senderJid);
  // Messages in the bot account's own "Message yourself" chat are owner-originated.
  const owner = isSelfChat || (Boolean(config.ownerNumber) && sender.endsWith(config.ownerNumber));
  const body = extractText(message).trim();
  const messageContent = message.message || {};
  const hasMedia = Boolean(messageContent.imageMessage || messageContent.videoMessage || messageContent.audioMessage || messageContent.documentMessage || messageContent.stickerMessage);

  let metadata = null;
  let isAdmin = false;
  let botIsAdmin = false;
  let groupSettings = {};
  if (isGroup) {
    try {
      metadata = await sock.groupMetadata(chat);
      const participant = metadata.participants.find((p) => jidNumber(p.id) === sender);
      const botParticipant = metadata.participants.find((p) => jidNumber(p.id) === jidNumber(sock.user?.id));
      isAdmin = Boolean(participant?.admin);
      botIsAdmin = Boolean(botParticipant?.admin);
      groupSettings = groupStore.get(chat, {});
    } catch (error) {
      logger.warn({ err: error }, "Could not load group metadata");
    }

    if (groupSettings.antispam || groupSettings.antiflood) {
      const key = chat + ":" + sender;
      const now = Date.now();
      const windowMs = groupSettings.antiflood ? 5000 : 7000;
      const limit = groupSettings.antiflood ? 5 : 6;
      const entries = (recentMessages.get(key) || []).filter((time) => now - time < windowMs);
      entries.push(now);
      recentMessages.set(key, entries);
      if (entries.length > limit) {
        if (botIsAdmin) {
          await sock.sendMessage(chat, { text: groupSettings.antiflood ? "🌊 Anti-flood: please slow down." : "⚠️ Please slow down; anti-spam protection is enabled." }, { quoted: message });
        }
        return;
      }
    }

    if (botIsAdmin && !isAdmin && !owner) {
      if (groupSettings.antibadword && (groupSettings.badwords || []).some((word) => word && body.toLocaleLowerCase().includes(String(word).toLocaleLowerCase()))) {
        await sock.sendMessage(chat, { delete: message.key });
        return;
      }
      if (groupSettings.antisticker && messageContent.stickerMessage) {
        await sock.sendMessage(chat, { delete: message.key });
        return;
      }
      if (groupSettings.antitag && (messageContent.extendedTextMessage?.contextInfo?.mentionedJid || []).length > 0) {
        await sock.sendMessage(chat, { delete: message.key });
        return;
      }
      if (groupSettings.antimedia && hasMedia) {
        await sock.sendMessage(chat, { delete: message.key });
        return;
      }
      const contextInfo = messageContent.extendedTextMessage?.contextInfo ||
        messageContent.imageMessage?.contextInfo || messageContent.videoMessage?.contextInfo ||
        messageContent.documentMessage?.contextInfo || messageContent.audioMessage?.contextInfo || {};
      if (groupSettings.antiforward && Number(contextInfo.forwardingScore || 0) > 0) {
        await sock.sendMessage(chat, { delete: message.key });
        return;
      }
      if (groupSettings.antimention && (contextInfo.mentionedJid || []).length > 5) {
        await sock.sendMessage(chat, { delete: message.key });
        return;
      }
      const cooldown = Number(groupSettings.slowmodeSeconds || 0);
      if (cooldown > 0) {
        const key = chat + ":" + sender;
        const now = Date.now();
        const previous = slowmodeMessages.get(key) || 0;
        if (now - previous < cooldown * 1000) {
          await sock.sendMessage(chat, { delete: message.key });
          return;
        }
        slowmodeMessages.set(key, now);
      }
    }

    if (groupSettings.antilink && /https?:\/\/(chat\.whatsapp\.com|wa\.me)\//i.test(body) && !isAdmin && !owner && botIsAdmin) {
      await sock.sendMessage(chat, { delete: message.key });
      return;
    }
  }

  if (!body) return;
  const prefix = globalStore.get("prefix", config.prefix);
  if (!body.startsWith(prefix)) {
    if (globalStore.get("autoreply", false) && !isGroup) {
      const replyText = globalStore.get("autoreplyText", "");
      if (replyText) await sock.sendMessage(chat, { text: replyText }, { quoted: message });
    }
    return;
  }

  const input = body.slice(prefix.length).trim();
  const firstSpace = input.search(/\s/);
  const name = (firstSpace === -1 ? input : input.slice(0, firstSpace)).toLowerCase();
  const rawArgs = firstSpace === -1 ? "" : input.slice(firstSpace + 1).trim();
  const args = rawArgs ? rawArgs.split(/\s+/) : [];
  const command = getCommand(name);
  if (!command) return;

  const ctx = {
    sock, message, chat, sender, senderJid, body, args, rawArgs,
    isGroup, isOwner: owner, isAdmin, botIsAdmin, groupSettings,
    store: globalStore,
    async saveGroupSetting(key, value) {
      const next = { ...groupStore.get(chat, {}), [key]: value };
      await groupStore.set(chat, next);
      ctx.groupSettings = next;
    }
  };
  const mode = String(globalStore.get("mode", config.mode) || "private").toLowerCase();
  if (!owner) {
    if (mode === "private" || mode === "silent") return;
    if (mode === "groups" && !isGroup) return;
    if (mode === "dms" && isGroup) return;
    if (mode === "admins" && (!isGroup || !isAdmin)) return;
  }
  const autoTyping = Boolean(globalStore.get("autotyping", false));
  try {
    if (autoTyping) await sock.sendPresenceUpdate("composing", chat).catch(() => {});
    await command.execute(ctx);
  } catch (error) {
    logger.error({ err: error, command: name }, "Command failed");
    await sock.sendMessage(chat, { text: "⚠️ Command failed. Check the bot logs." }, { quoted: message });
  } finally {
    if (autoTyping) await sock.sendPresenceUpdate("paused", chat).catch(() => {});
  }
}

export async function startWhatsApp() {
  const { state, saveCreds } = await useMultiFileAuthState(".auth");
  console.log("🔄 RAFSAN-X 3.0: Connecting to WhatsApp...");
  console.log("📁 Session: checking saved local credentials...");
  const sock = makeWASocket({
    auth: state, logger, browser: ["RAFSAN-X", "Chrome", "3.0"],
    markOnlineOnConnect: false, syncFullHistory: false
  });
  sock.ev.on("creds.update", saveCreds);
  sock.ev.on("connection.update", async ({ connection, lastDisconnect }) => {
    if (connection === "connecting") {
      console.log("🔄 WhatsApp connection is being established...");
      if (!state.creds.registered && !pairingRequested) {
        if (!/^\d{10,15}$/.test(config.pairingNumber)) {
          console.error("❌ Pairing number missing/invalid. Set PAIRING_NUMBER in the panel environment variables.");
        } else {
          pairingRequested = true;
          try {
            console.log("📲 Session not linked. Requesting a WhatsApp pairing code...");
            await new Promise((resolve) => setTimeout(resolve, 1800));
            const code = await sock.requestPairingCode(digits(config.pairingNumber));
            console.log("\n╭━━〔 RAFSAN-X LINK DEVICE 〕━━╮");
            console.log("┃ 🔐 Pairing Code:", code);
            console.log("┃ WhatsApp → Linked Devices → Link with phone number");
            console.log("╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯\n");
            console.log("⚠️ Keep this code private. Never share it with anyone.");
          } catch (error) {
            pairingRequested = false;
            console.error("❌ Pairing code request failed:", error?.message || error);
            console.error("Check PAIRING_NUMBER: country code + number, digits only.");
          }
        }
      }
    }
    if (connection === "open") {
      console.log("✅ RAFSAN-X 3.0 connected to WhatsApp.");
      console.log("💾 Session credentials are saved locally in .auth.");
      console.log("🤖 Bot is ready. Send .ping or .menu to test commands.");
      const selfJid = sock.user?.id;
      if (selfJid) {
        await sock.sendMessage(selfJid, { text: "✅ RAFSAN-X 3.0 connected successfully.\nSend .ping to test the command handler." }).catch((error) => {
          logger.warn({ err: error }, "Could not send connection confirmation to self chat");
        });
      }
    }
    if (connection === "close") {
      if (!state.creds.registered) pairingRequested = false;
      const status = lastDisconnect?.error?.output?.statusCode;
      if (status === DisconnectReason.loggedOut) {
        console.error("❌ WhatsApp session logged out. Pair again only if you intended to unlink this device.");
        return;
      }
      if (!reconnecting) {
        reconnecting = true;
        setTimeout(() => {
          reconnecting = false;
          console.log("🔁 Reconnecting to WhatsApp...");
          startWhatsApp().catch((error) => console.error("❌ Reconnect failed:", error));
        }, 2500);
      }
    }
  });
  sock.ev.on("group-participants.update", async (update) => {
    const settings = groupStore.get(update.id, {});
    const botNumber = jidNumber(sock.user?.id);
    const actor = jidNumber(update.author);
    const participants = Array.isArray(update.participants) ? update.participants : [];
    if (actor !== botNumber && participants.length && (update.action === "promote" || update.action === "demote")) {
      const shouldReverse = update.action === "promote" ? settings.antipromote : settings.antidemote;
      if (shouldReverse) {
        try {
          const metadata = await sock.groupMetadata(update.id);
          const botParticipant = metadata.participants.find((p) => jidNumber(p.id) === botNumber);
          if (botParticipant?.admin) {
            const guardKey = update.id + ":" + update.action + ":" + participants.map(jidNumber).join(",");
            if (!roleRevertGuard.has(guardKey)) {
              roleRevertGuard.add(guardKey);
              const reverseAction = update.action === "promote" ? "demote" : "promote";
              await sock.groupParticipantsUpdate(update.id, participants, reverseAction);
              setTimeout(() => roleRevertGuard.delete(guardKey), 10000);
              await sock.sendMessage(update.id, { text: "🛡️ " + (update.action === "promote" ? "Anti-promote" : "Anti-demote") + ": role change was reversed." });
            }
          }
        } catch (error) {
          logger.warn({ err: error }, "Could not enforce anti-role-change setting");
        }
      }
    }
    const isJoin = update.action === "add";
    const enabled = isJoin ? settings.welcome : settings.goodbye;
    if (!enabled || !Array.isArray(update.participants) || !update.participants.length) return;
    const mentions = update.participants;
    const label = isJoin ? "Welcome" : "Goodbye";
    await sock.sendMessage(update.id, {
      text: (globalStore.get((isJoin ? "welcomeText:" : "goodbyeText:") + update.id, "") || `👋 ${label} ${mentions.map((jid) => "@" + jidNumber(jid)).join(", ")}!`),
      mentions
    });
  });
  sock.ev.on("messages.upsert", async ({ messages, type }) => {
    if (type !== "notify") return;
    for (const message of messages) {
      try { await handleIncoming(sock, message); }
      catch (error) { logger.error({ err: error }, "Incoming message handler failed"); }
    }
  });
  return sock;
}
