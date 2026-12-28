import { registerCommand } from "./registry.js";

const add = (name, category, description, execute, aliases = []) =>
  registerCommand({ name, category, description, execute, aliases });
const arg = (ctx) => String(ctx.rawArgs || "").trim();
const send = (ctx, value) =>
  ctx.sock.sendMessage(ctx.chat, { text: String(value).slice(0, 3500) }, { quoted: ctx.message });
const requestJson = async (url) => {
  const response = await fetch(url, {
    headers: { "user-agent": "RAFSAN-X-3.0/1.0", accept: "application/json" },
    signal: AbortSignal.timeout(12000)
  });
  if (!response.ok) throw new Error("Upstream service returned " + response.status);
  return response.json();
};
const safeDate = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(value + "T00:00:00Z");
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value ? null : date;
};

add("dict", "SEARCH", "Look up an English word definition", async (ctx) => {
  const word = arg(ctx).split(/\s+/)[0];
  if (!word || !/^[\p{L}'-]{1,50}$/u.test(word)) return send(ctx, "Usage: .dict <English word>");
  try {
    const data = await requestJson("https://api.dictionaryapi.dev/api/v2/entries/en/" + encodeURIComponent(word));
    const entry = data?.[0];
    const meanings = (entry?.meanings || []).slice(0, 3).map((m) => {
      const definition = m.definitions?.[0]?.definition || "No definition available";
      return "• " + m.partOfSpeech + ": " + definition;
    });
    return send(ctx, "📖 " + entry.word + "\n" + (entry.phonetic ? entry.phonetic + "\n" : "") + (meanings.join("\n") || "No definition found."));
  } catch {
    return send(ctx, "❌ Definition unavailable. Check the spelling or try again later.");
  }
}, ["define"]);

add("wiki", "SEARCH", "Search Wikipedia for a short article summary", async (ctx) => {
  const query = arg(ctx);
  if (!query || query.length > 120) return send(ctx, "Usage: .wiki <topic>");
  try {
    const url = "https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=" +
      encodeURIComponent(query) + "&gsrlimit=1&prop=extracts&exintro=1&explaintext=1&format=json&origin=*";
    const data = await requestJson(url);
    const page = Object.values(data?.query?.pages || {})[0];
    if (!page) return send(ctx, "No Wikipedia result found.");
    const summary = String(page.extract || "").replace(/\s+/g, " ").trim().slice(0, 2200);
    return send(ctx, "📚 " + page.title + "\n\n" + (summary || "No summary available.") +
      "\n\nSource: https://en.wikipedia.org/?curid=" + page.pageid);
  } catch {
    return send(ctx, "❌ Wikipedia search is temporarily unavailable.");
  }
}, ["wikisearch"]);

add("country", "SEARCH", "Show basic public information about a country", async (ctx) => {
  const name = arg(ctx);
  if (!name || name.length > 80) return send(ctx, "Usage: .country <country name>");
  try {
    const data = await requestJson("https://restcountries.com/v3.1/name/" + encodeURIComponent(name) + "?fields=name,capital,region,subregion,population,cca2,currencies,languages,timezones");
    const c = data?.[0];
    if (!c) return send(ctx, "Country not found.");
    const currencies = Object.values(c.currencies || {}).map((v) => v.name + (v.symbol ? " (" + v.symbol + ")" : "")).join(", ");
    return send(ctx, [
      "🌍 " + (c.name?.common || name),
      "Capital: " + (c.capital || ["Not listed"]).join(", "),
      "Region: " + [c.region, c.subregion].filter(Boolean).join(" / "),
      "Population: " + Number(c.population || 0).toLocaleString("en-US"),
      "Currency: " + (currencies || "Not listed"),
      "Languages: " + Object.values(c.languages || {}).join(", "),
      "Time zones: " + (c.timezones || []).slice(0, 5).join(", "),
      "Country code: " + (c.cca2 || "N/A")
    ].join("\n"));
  } catch {
    return send(ctx, "❌ Country data unavailable or country not found.");
  }
}, ["countryinfo"]);

add("github", "SEARCH", "Show public GitHub repository information", async (ctx) => {
  const repo = arg(ctx).replace(/^https?:\/\/(www\.)?github\.com\//i, "").replace(/\.git$/i, "").replace(/\/$/, "");
  if (!/^[A-Za-z0-9_.-]{1,39}\/[A-Za-z0-9_.-]{1,100}$/.test(repo)) return send(ctx, "Usage: .github <owner/repository>");
  try {
    const data = await requestJson("https://api.github.com/repos/" + repo.split("/").map(encodeURIComponent).join("/"));
    return send(ctx, [
      "🐙 " + data.full_name,
      data.description || "No description",
      "⭐ Stars: " + Number(data.stargazers_count).toLocaleString("en-US"),
      "🍴 Forks: " + Number(data.forks_count).toLocaleString("en-US"),
      "🧩 Language: " + (data.language || "Not specified"),
      "📅 Updated: " + new Date(data.updated_at).toISOString().slice(0, 10),
      "🔗 " + data.html_url
    ].join("\n"));
  } catch {
    return send(ctx, "❌ Public repository not found or GitHub is unavailable.");
  }
}, ["ghrepo"]);

add("recipe", "SEARCH", "Find a meal recipe by name", async (ctx) => {
  const query = arg(ctx);
  if (!query || query.length > 80) return send(ctx, "Usage: .recipe <meal name>");
  try {
    const data = await requestJson("https://www.themealdb.com/api/json/v1/1/search.php?s=" + encodeURIComponent(query));
    const meal = data?.meals?.[0];
    if (!meal) return send(ctx, "No recipe found for that search.");
    const ingredients = [];
    for (let i = 1; i <= 20; i++) {
      const item = String(meal["strIngredient" + i] || "").trim();
      const measure = String(meal["strMeasure" + i] || "").trim();
      if (item) ingredients.push("• " + [measure, item].filter(Boolean).join(" "));
    }
    return send(ctx, "🍲 " + meal.strMeal + "\nCategory: " + (meal.strCategory || "N/A") +
      "\nArea: " + (meal.strArea || "N/A") + "\n\nIngredients:\n" + ingredients.slice(0, 12).join("\n") +
      "\n\nInstructions: " + String(meal.strInstructions || "See recipe source").replace(/\s+/g, " ").slice(0, 1000) +
      "\n\nSource: " + (meal.strSource || meal.strYoutube || "TheMealDB"));
  } catch {
    return send(ctx, "❌ Recipe search is temporarily unavailable.");
  }
}, ["mealsearch"]);

add("numfact", "FACTS", "Show a public fact about a number", async (ctx) => {
  const value = arg(ctx) || "random";
  if (!(value === "random" || /^\d{1,7}$/.test(value))) return send(ctx, "Usage: .numfact <number|random>");
  try {
    const response = await fetch("https://numbersapi.com/" + value + "/trivia?json", { signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw new Error("Numbers API unavailable");
    const data = await response.json();
    return send(ctx, "🔢 " + (data.text || "No fact found."));
  } catch {
    return send(ctx, "❌ Number fact service is temporarily unavailable.");
  }
});

add("worldclock", "TIME", "Show the current time in an IANA time zone", async (ctx) => {
  const zone = arg(ctx) || "Asia/Dhaka";
  try {
    const now = new Date();
    const time = new Intl.DateTimeFormat("en-GB", { timeZone: zone, dateStyle: "full", timeStyle: "long" }).format(now);
    return send(ctx, "🕒 " + zone + "\n" + time);
  } catch {
    return send(ctx, "Invalid time zone. Example: .worldclock Asia/Dhaka");
  }
}, ["timein"]);

add("age", "UTILITY", "Calculate age from a date of birth", async (ctx) => {
  const birth = safeDate(arg(ctx));
  if (!birth) return send(ctx, "Usage: .age YYYY-MM-DD");
  const todayText = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  const today = safeDate(todayText);
  if (birth > today) return send(ctx, "Birth date cannot be in the future.");
  let years = today.getUTCFullYear() - birth.getUTCFullYear();
  let months = today.getUTCMonth() - birth.getUTCMonth();
  let days = today.getUTCDate() - birth.getUTCDate();
  if (days < 0) { months--; days += new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 0)).getUTCDate(); }
  if (months < 0) { years--; months += 12; }
  return send(ctx, "🎂 Age: " + years + " years, " + months + " months, " + days + " days");
});

add("countdown", "UTILITY", "Count days until a date", async (ctx) => {
  const target = safeDate(arg(ctx));
  if (!target) return send(ctx, "Usage: .countdown YYYY-MM-DD");
  const todayText = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  const today = safeDate(todayText);
  const days = Math.round((target.getTime() - today.getTime()) / 86400000);
  return send(ctx, days === 0 ? "🎯 That date is today!" : days > 0 ? "⏳ " + days + " day(s) remaining." : "📅 The date passed " + Math.abs(days) + " day(s) ago.");
});

add("weather", "UTILITY", "Show current weather for a city", async (ctx) => {
  const city = arg(ctx);
  if (!city || city.length > 80) return send(ctx, "Usage: .weather <city>");
  try {
    const geo = await requestJson("https://geocoding-api.open-meteo.com/v1/search?count=1&language=en&format=json&name=" + encodeURIComponent(city));
    const place = geo?.results?.[0];
    if (!place) return send(ctx, "City not found.");
    const data = await requestJson("https://api.open-meteo.com/v1/forecast?current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,weather_code&timezone=auto&latitude=" + place.latitude + "&longitude=" + place.longitude);
    const c = data.current || {};
    return send(ctx, "🌦️ " + place.name + (place.country ? ", " + place.country : "") +
      "\nTemperature: " + c.temperature_2m + "°C" +
      "\nFeels like: " + c.apparent_temperature + "°C" +
      "\nHumidity: " + c.relative_humidity_2m + "%" +
      "\nWind: " + c.wind_speed_10m + " km/h" +
      "\nWeather code: " + c.weather_code + "\nSource: Open-Meteo");
  } catch {
    return send(ctx, "❌ Weather data is temporarily unavailable.");
  }
});

add("addnote", "NOTES", "Save a private note for your WhatsApp sender number", async (ctx) => {
  if (ctx.isGroup) return send(ctx, "🔒 For privacy, use note commands in a private chat.");
  const value = arg(ctx);
  if (!value || value.length > 500) return send(ctx, "Usage: .addnote <note, max 500 characters>");
  const key = "notes:" + ctx.sender;
  const notes = ctx.store.get(key, []);
  if (!Array.isArray(notes) || notes.length >= 20) return send(ctx, "Your note limit (20) has been reached.");
  notes.push({ text: value, createdAt: new Date().toISOString() });
  await ctx.store.set(key, notes);
  return send(ctx, "📝 Note saved. Total notes: " + notes.length);
});

add("getnotes", "NOTES", "List your saved private notes", async (ctx) => {
  if (ctx.isGroup) return send(ctx, "🔒 For privacy, use note commands in a private chat.");
  const notes = ctx.store.get("notes:" + ctx.sender, []);
  if (!Array.isArray(notes) || !notes.length) return send(ctx, "You have no saved notes. Use .addnote <text>");
  return send(ctx, "🗒️ YOUR NOTES\n" + notes.map((n, i) => (i + 1) + ". " + n.text).join("\n"));
}, ["notes"]);

add("delnote", "NOTES", "Delete one of your saved notes by number", async (ctx) => {
  if (ctx.isGroup) return send(ctx, "🔒 For privacy, use note commands in a private chat.");
  const index = Number(arg(ctx));
  const key = "notes:" + ctx.sender;
  const notes = ctx.store.get(key, []);
  if (!Array.isArray(notes) || !Number.isInteger(index) || index < 1 || index > notes.length) return send(ctx, "Usage: .delnote <note number>");
  notes.splice(index - 1, 1);
  await ctx.store.set(key, notes);
  return send(ctx, "🗑️ Note deleted.");
});

add("delallnotes", "NOTES", "Delete all your saved notes", async (ctx) => {
  if (ctx.isGroup) return send(ctx, "🔒 For privacy, use note commands in a private chat.");
  await ctx.store.set("notes:" + ctx.sender, []);
  return send(ctx, "🗑️ All your notes were deleted.");
});
