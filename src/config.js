const numberOrEmpty = (value = "") => String(value).replace(/[^0-9]/g, "");

export const config = Object.freeze({
  botName: process.env.BOT_NAME?.trim() || "RAFSAN-X 3.0",
  prefix: process.env.PREFIX || ".",
  ownerName: process.env.OWNER_NAME?.trim() || "RAFSAN X",
  adminName: process.env.ADMIN_NAME?.trim() || "NOT SET",
  ownerNumber: numberOrEmpty(process.env.OWNER_NUMBER),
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
  if (!["private", "public"].includes(config.mode)) warnings.push("BOT_MODE must be private or public.");
  return warnings;
}
