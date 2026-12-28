import { registerCommand } from "./registry.js";
import { createHash } from "node:crypto";

const send = (ctx, text) => ctx.sock.sendMessage(ctx.chat, { text }, { quoted: ctx.message });
const requestToken = (jid) => createHash("sha256").update(String(jid)).digest("hex").slice(0, 7).toUpperCase();
async function pendingRequests(ctx) {
  if (!ctx.isGroup) throw new Error("এই কমান্ড শুধু গ্রুপে ব্যবহার করা যাবে।");
  if (!ctx.isAdmin && !ctx.isOwner) throw new Error("শুধু গ্রুপ অ্যাডমিন ব্যবহার করতে পারবেন।");
  if (!ctx.botIsAdmin) throw new Error("আগে বটকে গ্রুপ অ্যাডমিন করুন।");
  if (typeof ctx.sock.groupRequestParticipantsList !== "function" ||
      typeof ctx.sock.groupRequestParticipantsUpdate !== "function") {
    throw new Error("এই Baileys session-এ join request API পাওয়া যায়নি।");
  }
  return ctx.sock.groupRequestParticipantsList(ctx.chat);
}
registerCommand({
  name: "joinrequests",
  aliases: ["joinreqs", "pendingreqs"],
  category: "GROUP-ADMIN",
  description: "List pending group join requests (admins only)",
  async execute(ctx) {
    try {
      const list = await pendingRequests(ctx);
      if (!list?.length) return send(ctx, "📥 কোনো pending join request নেই।");
      const lines = list.slice(0, 30).map((item) =>
        "• " + requestToken(item.jid) + " — " + (String(item.jid || "").includes("@lid") ? "Private member ID" : "••••" + String(item.jid || "").replace(/\D/g, "").slice(-4))
      );
      return send(ctx, "📥 PENDING JOIN REQUESTS: " + list.length + "\n" + lines.join("\n") +
        (list.length > 30 ? "\n…আরও " + (list.length - 30) + "টি" : "") +
        "\n\nএকটি নির্দিষ্ট request approve: .acceptrequest <token>\nReject: .rejectrequest <token>");
    } catch (error) {
      return send(ctx, "❌ " + error.message);
    }
  }
});
async function decide(ctx, action) {
  try {
    const token = String(ctx.args?.[0] || "").toUpperCase();
    if (!/^[A-F0-9]{7}$/.test(token)) return send(ctx, "ব্যবহার: ." + (action === "approve" ? "acceptrequest" : "rejectrequest") + " <request token>");
    const list = await pendingRequests(ctx);
    const target = list?.find((item) => requestToken(item.jid) === token)?.jid;
    if (!target) return send(ctx, "এই token-এর pending request পাওয়া যায়নি। .joinrequests দিয়ে আবার তালিকা দেখুন।");
    await ctx.sock.groupRequestParticipantsUpdate(ctx.chat, [target], action);
    return send(ctx, action === "approve" ? "✅ Join request approved." : "🚫 Join request rejected.");
  } catch (error) {
    return send(ctx, "❌ " + error.message);
  }
}
registerCommand({
  name: "acceptrequest",
  aliases: ["approverequest"],
  category: "GROUP-ADMIN",
  description: "Approve one selected pending group join request",
  async execute(ctx) { return decide(ctx, "approve"); }
});
registerCommand({
  name: "rejectrequest",
  aliases: ["denyrequest"],
  category: "GROUP-ADMIN",
  description: "Reject one selected pending group join request",
  async execute(ctx) { return decide(ctx, "reject"); }
});
