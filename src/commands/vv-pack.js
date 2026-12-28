import { registerCommand } from "./registry.js";

const send = (ctx, text) =>
  ctx.sock.sendMessage(ctx.chat, { text }, { quoted: ctx.message });

registerCommand({
  name: "vv",
  aliases: ["viewonce", "vo"],
  category: "MEDIA-TOOLS",
  description: "Show safe usage information for View Once media",
  async execute(ctx) {
    return send(ctx,
      "🔒 VIEW ONCE PRIVACY\n\n" +
      "এই কমান্ড View Once ছবি, ভিডিও বা অডিও ডাউনলোড/কপি করে না। " +
      "প্রেরকের একবার দেখার সীমাবদ্ধতা সম্মান করা হয়।\n\n" +
      "মিডিয়াটি রাখতে চাইলে প্রেরককে সেটি সাধারণ ছবি/ভিডিও হিসেবে আবার পাঠাতে বলুন।\n" +
      "সাধারণ ছবির জন্য .sticker এবং সাধারণ স্টিকারের জন্য .toimg ব্যবহার করতে পারেন।"
    );
  }
});
