import { registerCommand } from "./registry.js";
import { Sticker, StickerTypes } from "wa-sticker-formatter";
import sharp from "sharp";
import yts from "yt-search";
import ytdl from "@distube/ytdl-core";

const add=(name,category,description,execute,aliases=[])=>registerCommand({name,category,description,execute,aliases});
const send=(ctx,text)=>ctx.sock.sendMessage(ctx.chat,{text},{quoted:ctx.message});
const ownerOrAdmin=(ctx)=>ctx.isOwner||ctx.isAdmin;
const targetFrom=(ctx)=>ctx.message.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0]
  ||ctx.message.message?.extendedTextMessage?.contextInfo?.participant
  ||ctx.message.message?.imageMessage?.contextInfo?.participant
  ||ctx.message.message?.videoMessage?.contextInfo?.participant;
const requireGroup=async(ctx)=>{if(!ctx.isGroup){await send(ctx,"This command works in groups only.");return false;}if(!ownerOrAdmin(ctx)){await send(ctx,"Group admins or bot owner only.");return false;}if(!ctx.botIsAdmin){await send(ctx,"Make the bot a group admin first.");return false;}return true;};

for (const [name,action,label] of [
 ["kick","remove","removed"],["promote","promote","promoted"],["demote","demote","demoted"]
]) add(name,"GROUP",`Safely ${action} one mentioned or quoted member`,async(ctx)=>{
 if(!await requireGroup(ctx))return;
 const target=targetFrom(ctx);
 if(!target)return send(ctx,`Reply to one member or mention them: .${name} @member`);
 if(target===ctx.sock.user?.id)return send(ctx,"I cannot apply this action to myself.");
 if(target.split("@")[0]===ctx.sender)return send(ctx,"You cannot target yourself with this command.");
 try{await ctx.sock.groupParticipantsUpdate(ctx.chat,[target],action);return send(ctx,`✅ Member ${label}.`);}
 catch(e){return send(ctx,"Action failed. Check the target's role and bot permissions.");}
});

add("groupname","GROUP","Change the group subject",async(ctx)=>{
 if(!await requireGroup(ctx))return;const value=ctx.rawArgs.trim();
 if(!value||value.length>100)return send(ctx,"Usage: .groupname <new name (max 100 chars)>");
 await ctx.sock.groupUpdateSubject(ctx.chat,value);return send(ctx,"✅ Group name updated.");
});
add("groupdesc","GROUP","Change the group description",async(ctx)=>{
 if(!await requireGroup(ctx))return;const value=ctx.rawArgs.trim();
 if(!value||value.length>2048)return send(ctx,"Usage: .groupdesc <description>");
 await ctx.sock.groupUpdateDescription(ctx.chat,value);return send(ctx,"✅ Group description updated.");
});
add("grouplink","GROUP","Get the group invite link",async(ctx)=>{
 if(!await requireGroup(ctx))return;const code=await ctx.sock.groupInviteCode(ctx.chat);
 return send(ctx,"🔗 https://chat.whatsapp.com/"+code);
},["link"]);
add("revokelink","GROUP","Reset the group invite link",async(ctx)=>{
 if(!await requireGroup(ctx))return;await ctx.sock.groupRevokeInvite(ctx.chat);return send(ctx,"✅ Group invite link reset.");
});
add("mute","GROUP","Close group messaging for members",async(ctx)=>{
 if(!await requireGroup(ctx))return;await ctx.sock.groupSettingUpdate(ctx.chat,"announcement");return send(ctx,"🔒 Group is now admin-only.");
});
add("unmute","GROUP","Allow all members to message",async(ctx)=>{
 if(!await requireGroup(ctx))return;await ctx.sock.groupSettingUpdate(ctx.chat,"not_announcement");return send(ctx,"🔓 All members can message again.");
});
add("tagadmins","GROUP","Mention group admins",async(ctx)=>{
 if(!ctx.isGroup)return send(ctx,"Groups only.");
 const meta=await ctx.sock.groupMetadata(ctx.chat);const people=meta.participants.filter(p=>p.admin);
 if(!people.length)return send(ctx,"No admins found.");
 return ctx.sock.sendMessage(ctx.chat,{text:"🛡️ Group admins\n"+people.map(p=>"• @"+p.id.split("@")[0]).join("\n"),mentions:people.map(p=>p.id)},{quoted:ctx.message});
},["admin"]);
add("sticker","STICKERS","Create a sticker from a replied image",async(ctx)=>{
 const q=ctx.message.message?.extendedTextMessage?.contextInfo?.quotedMessage;
 const media=q?.imageMessage;
 if(!media)return send(ctx,"Reply to an image with .sticker (image stickers only).");
 const quoted={key:{remoteJid:ctx.chat,id:ctx.message.message.extendedTextMessage.contextInfo.stanzaId,participant:ctx.message.message.extendedTextMessage.contextInfo.participant},message:q};
 const stream=await ctx.sock.downloadMediaMessage(quoted,"buffer",{});
 const sticker=new Sticker(stream,{pack:"RAFSAN-X 3.0",author:"RAFSAN X",type:StickerTypes.FULL,quality:75});
 return ctx.sock.sendMessage(ctx.chat,await sticker.toMessage(),{quoted:ctx.message});
},["s"]);
add("toimg","STICKERS","Convert a replied static sticker to PNG",async(ctx)=>{
 const q=ctx.message.message?.extendedTextMessage?.contextInfo?.quotedMessage;
 const media=q?.stickerMessage;
 if(!media)return send(ctx,"Reply to a static sticker with .toimg.");
 const quoted={key:{remoteJid:ctx.chat,id:ctx.message.message.extendedTextMessage.contextInfo.stanzaId,participant:ctx.message.message.extendedTextMessage.contextInfo.participant},message:q};
 const input=await ctx.sock.downloadMediaMessage(quoted,"buffer",{});
 const png=await sharp(input,{animated:false}).png().toBuffer();
 return ctx.sock.sendMessage(ctx.chat,{image:png,caption:"Converted by RAFSAN-X 3.0"},{quoted:ctx.message});
},["img"]);
add("play","MUSIC","Search YouTube and send the selected audio",async(ctx)=>{
 const query=ctx.rawArgs.trim();if(!query)return send(ctx,"Usage: .play <song name>");
 if(query.length>150)return send(ctx,"Search query is too long.");
 const result=await yts(query);const video=result.videos?.[0];
 if(!video)return send(ctx,"No matching YouTube video was found.");
 if(video.seconds>600)return send(ctx,"This audio is longer than the 10-minute safety limit.");
 await send(ctx,`🎵 ${video.title}\n⏱️ ${video.timestamp}\n🔗 ${video.url}\nPreparing audio…`);
 const info=await ytdl.getInfo(video.url);
 const format=ytdl.chooseFormat(info.formats,{quality:"highestaudio",filter:"audioonly"});
 if(!format?.url)return send(ctx,"No compatible audio stream is available for this video.");
 const stream=ytdl.downloadFromInfo(info,{format});
 const chunks=[];let size=0;
 for await(const chunk of stream){size+=chunk.length;if(size>18*1024*1024){stream.destroy();throw new Error("Audio exceeds 18 MB limit.");}chunks.push(chunk);}
 const audio=Buffer.concat(chunks);
 const container=String(format.container||"webm").toLowerCase();
 const mimeType=container==="mp4"?"audio/mp4":"audio/webm";
 const extension=container==="mp4"?"m4a":"webm";
 return ctx.sock.sendMessage(ctx.chat,{audio,mimetype:mimeType,fileName:(video.title.replace(/[\\/:*?\"<>|]/g,"_").slice(0,80)||"audio")+"."+extension,ptt:false},{quoted:ctx.message});
},["song","ytaudio"]);
