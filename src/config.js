try {
  if (typeof process.loadEnvFile === "function") process.loadEnvFile(".env");
} catch (error) {
  if (error?.code !== "ENOENT") console.warn("[CONFIG] Could not load .env:", error.message);
}

const numberOrEmpty = (value = "") => String(value).replace(/[^0-9]/g, "");

export const config = Object.freeze({
  botName: process.env.BOT_NAME?.trim() || "RAFSAN-X 3.0",
  prefix: process.env.PREFIX || ".",
  ownerName: process.env.OWNER_NAME?.trim() || "RAFSAN X",
  adminName: process.env.ADMIN_NAME?.trim() || "NOT SET",
  ownerNumber: numberOrEmpty(process.env.OWNER_NUMBER || process.env.PAIRING_NUMBER),
  pairingNumber: numberOrEmpty(process.env.PAIRING_NUMBER || process.env.OWNER_NUMBER),
  timezone: process.env.TIMEZONE || "Asia/Dhaka",
  language: process.env.LANGUAGE || "en",
  mode: process.env.BOT_MODE || "private",
  menuMedia: process.env.MENU_MEDIA || "image",
  menuImageUrl: process.env.MENU_IMAGE_URL || "https://raw.githubusercontent.com/mmd419350-pixel/RAFSAN-X-3.0/main/assets/menu.svg",
  menuVideoUrl: process.env.MENU_VIDEO_URL || ""
});

export function validateConfig() {
  const warnings = [];
  if (!["en", "bn"].includes(config.language)) warnings.push("LANGUAGE must be en or bn; menu will use English.");
  if (!["private", "public", "groups", "dms", "admins", "silent"].includes(config.mode)) warnings.push("BOT_MODE must be private, public, groups, dms, admins or silent.");
  if (config.ownerNumber && !/^\d{10,15}$/.test(config.ownerNumber)) warnings.push("OWNER_NUMBER should contain 10–15 digits including the country code.");
  if (config.pairingNumber && !/^\d{10,15}$/.test(config.pairingNumber)) warnings.push("PAIRING_NUMBER should contain 10–15 digits including the country code.");
  return warnings;
}
