export function normalizeJid(jid) {
  return String(jid || "").replace(/:\d+(?=@)/, "");
}

export function jidNumber(jid) {
  return normalizeJid(jid).split("@")[0];
}

export function isSameJid(left, right) {
  return Boolean(left && right && normalizeJid(left) === normalizeJid(right));
}
