import { registerCommand } from "./registry.js";

const add = (name, category, description, execute, aliases = []) =>
  registerCommand({ name, category, description, execute, aliases });
const send = (ctx, value) => ctx.sock.sendMessage(ctx.chat, { text: String(value) }, { quoted: ctx.message });
const arg = (ctx) => String(ctx.rawArgs || "").trim();

add("linecount", "ULTIMATE-TOOLS", "Count lines in text", async (ctx) => {
  const s = arg(ctx); return send(ctx, s ? "Lines: " + s.split(/\\r?\\n/).length : "Usage: .linecount <text>");
});
add("textwords", "ULTIMATE-TOOLS", "Count words in text", async (ctx) => {
  const s = arg(ctx); return send(ctx, s ? "Words: " + (s.match(/\\S+/g) || []).length : "Usage: .textwords <text>");
});
add("dedupe", "ULTIMATE-TOOLS", "Remove duplicate words while preserving order", async (ctx) => {
  const s = arg(ctx); if (!s) return send(ctx, "Usage: .dedupe <text>");
  return send(ctx, [...new Set(s.split(/\\s+/))].join(" "));
});
add("sorttext", "ULTIMATE-TOOLS", "Sort words alphabetically", async (ctx) => {
  const s = arg(ctx); if (!s) return send(ctx, "Usage: .sorttext <words>");
  return send(ctx, s.split(/\\s+/).sort((a,b) => a.localeCompare(b)).join(" "));
});
add("shuffletext", "ULTIMATE-TOOLS", "Shuffle the order of words", async (ctx) => {
  const s = arg(ctx); if (!s) return send(ctx, "Usage: .shuffletext <text>");
  const a = s.split(/\\s+/); for (let i=a.length-1;i>0;i--) { const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; }
  return send(ctx, a.join(" "));
});
add("jsonpretty", "ULTIMATE-TOOLS", "Format JSON with indentation", async (ctx) => {
  try { return send(ctx, JSON.stringify(JSON.parse(arg(ctx)), null, 2)); }
  catch { return send(ctx, "Usage: .jsonpretty <valid JSON>"); }
});
add("jsonmin", "ULTIMATE-TOOLS", "Minify JSON text", async (ctx) => {
  try { return send(ctx, JSON.stringify(JSON.parse(arg(ctx)))); }
  catch { return send(ctx, "Usage: .jsonmin <valid JSON>"); }
});
add("morse", "ULTIMATE-TOOLS", "Convert Latin letters and digits to Morse code", async (ctx) => {
  const map={a:".-",b:"-...",c:"-.-.",d:"-..",e:".",f:"..-.",g:"--.",h:"....",i:"..",j:".---",k:"-.-",l:".-..",m:"--",n:"-.",o:"---",p:".--.",q:"--.-",r:".-.",s:"...",t:"-",u:"..-",v:"...-",w:".--",x:"-..-",y:"-.--",z:"--..",0:"-----",1:".----",2:"..---",3:"...--",4:"....-",5:".....",6:"-....",7:"--...",8:"---..",9:"----."};
  const s=arg(ctx).toLowerCase(); if(!s)return send(ctx,"Usage: .morse <text>");
  return send(ctx,[...s].map(c=>c===" "?"/":map[c]||"?").join(" "));
});
add("unmorse", "ULTIMATE-TOOLS", "Decode supported Morse code", async (ctx) => {
  const map={" .-":"a"}; const reverse={" .-":"a"};
  const codes={".-":"a","-...":"b","-.-.":"c","-..":"d",".":"e","..-.":"f","--.":"g","....":"h","..":"i",".---":"j","-.-":"k",".-..":"l","--":"m","-.":"n","---":"o",".--.":"p","--.-":"q",".-.":"r","...":"s","-":"t","..-":"u","...-":"v",".--":"w","-..-":"x","-.--":"y","--..":"z","-----":"0",".----":"1","..---":"2","...--":"3","....-":"4",".....":"5","-....":"6","--...":"7","---..":"8","----.":"9"};
  const s=arg(ctx); if(!s)return send(ctx,"Usage: .unmorse <Morse code>");
  return send(ctx,s.split(" / ").map(word=>word.split(/\\s+/).map(c=>codes[c]||"?").join("")).join(" "));
});
add("percentage", "ULTIMATE-TOOLS", "Calculate a percentage of a number", async (ctx) => {
  const [p,n]=arg(ctx).split(/[ ,]+/).map(Number);
  if(!Number.isFinite(p)||!Number.isFinite(n))return send(ctx,"Usage: .percentage <percent> <number>");
  return send(ctx, p+"% of "+n+" = "+(p*n/100));
});
add("discount", "ULTIMATE-TOOLS", "Calculate price after a discount", async (ctx) => {
  const [price,rate]=arg(ctx).split(/[ ,]+/).map(Number);
  if(!Number.isFinite(price)||!Number.isFinite(rate)||price<0||rate<0||rate>100)return send(ctx,"Usage: .discount <price> <discount-percent>");
  return send(ctx,"Discount: "+(price*rate/100).toFixed(2)+"\\nFinal price: "+(price*(1-rate/100)).toFixed(2));
});
add("roman", "ULTIMATE-TOOLS", "Convert an integer from 1 to 3999 to Roman numerals", async (ctx) => {
  let n=Number(arg(ctx)); if(!Number.isInteger(n)||n<1||n>3999)return send(ctx,"Usage: .roman <1-3999>");
  const vals=[[1000,"M"],[900,"CM"],[500,"D"],[400,"CD"],[100,"C"],[90,"XC"],[50,"L"],[40,"XL"],[10,"X"],[9,"IX"],[5,"V"],[4,"IV"],[1,"I"]];
  let out=""; for(const [v,s] of vals)while(n>=v){out+=s;n-=v;} return send(ctx,out);
});
add("distance", "UTILITY", "Calculate distance between two latitude/longitude points in km", async (ctx) => {
  const v=arg(ctx).split(/[ ,]+/).map(Number);
  if(v.length!==4||!v.every(Number.isFinite)||v[0]<-90||v[0]>90||v[2]<-90||v[2]>90||Math.abs(v[1])>180||Math.abs(v[3])>180)return send(ctx,"Usage: .distance <lat1> <lon1> <lat2> <lon2>");
  const r=Math.PI/180,dLat=(v[2]-v[0])*r,dLon=(v[3]-v[1])*r;
  const h=Math.sin(dLat/2)**2+Math.cos(v[0]*r)*Math.cos(v[2]*r)*Math.sin(dLon/2)**2;
  return send(ctx,"Distance: "+(6371*2*Math.asin(Math.sqrt(h))).toFixed(2)+" km");
});
add("units", "UTILITY", "Convert common length units", async (ctx) => {
  const [value,unit]=arg(ctx).toLowerCase().split(/\\s+/); const n=Number(value);
  const factors={m:1,cm:.01,mm:.001,km:1000,ft:.3048,in:.0254};
  if(!Number.isFinite(n)||!factors[unit])return send(ctx,"Usage: .units <number> <m|cm|mm|km|ft|in>");
  const metres=n*factors[unit]; return send(ctx,["m","cm","mm","km","ft","in"].map(k=>k+": "+(metres/factors[k]).toFixed(4)).join("\\n"));
});
add("8ball", "FUN", "Give a lighthearted random answer", async (ctx) => {
  if(!arg(ctx))return send(ctx,"Usage: .8ball <question>");
  return send(ctx,["Yes, definitely.","Maybe.","It is uncertain.","Try again later.","Probably not.","No."][Math.floor(Math.random()*6)]);
});
add("joke", "FUN", "Tell a clean short joke", async (ctx) => send(ctx,["Why did the computer go to the doctor? It had a virus.","Why was the maths book calm? It had all its problems figured out.","What do you call a sleeping phone? A nap-top."][Math.floor(Math.random()*3)]));
add("fact", "FUN", "Share a general knowledge fact", async (ctx) => send(ctx,["Honeybees communicate food locations through movement.","A day on Venus is longer than its year.","Octopuses have three hearts.","The Pacific Ocean is the largest ocean on Earth."][Math.floor(Math.random()*4)]));
add("goodnight", "QUOTES", "Send a friendly good-night message", async (ctx) => send(ctx,"🌙 শুভরাত্রি! আগামীকাল নতুন আশা ও ভালো কাজের সুযোগ নিয়ে আসুক।"));
add("quote2", "QUOTES", "Share an additional positive quote", async (ctx) => send(ctx,["ধৈর্য আর নিয়মিত চেষ্টা কঠিন কাজকেও সহজ করে।","সততা এমন সম্পদ, যা বিশ্বাস তৈরি করে।","আজকের ছোট অগ্রগতিও অগ্রগতি।"][Math.floor(Math.random()*3)]));
add("why", "FUN", "Give a playful random why answer", async (ctx) => send(ctx,arg(ctx)?"কারণ প্রতিটি ঘটনার পেছনে কোনো না কোনো কারণ থাকে!":"Usage: .why <question>"));
add("teddy", "FUN", "Send a friendly teddy bear message", async (ctx) => send(ctx,"🧸 একটি ছোট্ট ভার্চুয়াল টেডি—ভালো থেকো, হাসিখুশি থেকো!"));
add("groupstatus", "GROUP", "Show current group protection status", async (ctx) => {
  if(!ctx.isGroup)return send(ctx,"This command works in groups only.");
  const s=ctx.groupSettings||{}; return send(ctx,"⚙️ Group status\\n"+Object.entries(s).map(([k,v])=>k+": "+(v?"ON":"OFF")).join("\\n"));
});
