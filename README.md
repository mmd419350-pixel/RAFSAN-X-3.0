<div align="center">

# ⚡ RAFSAN-X 3.0

### `[ COMMAND MATRIX • GROUP DEFENCE • AUTOMATION CORE ]`

**A modular WhatsApp automation bot powered by Node.js + Baileys**

[![Node.js](https://img.shields.io/badge/Node.js-22.9%2B-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Baileys](https://img.shields.io/badge/ENGINE-BAILEYS-25D366?style=for-the-badge&logo=whatsapp&logoColor=white)](https://github.com/WhiskeySockets/Baileys)
[![Commands](https://img.shields.io/badge/COMMANDS-LIVE-00E5FF?style=for-the-badge)](#-command-matrix)
[![Architecture](https://img.shields.io/badge/ARCHITECTURE-MODULAR-8A2BE2?style=for-the-badge)](#-system-map)
[![Runtime](https://img.shields.io/badge/RUNTIME-NODE_22.9%2B-111111?style=for-the-badge)](#-installation)

```text
╔════════════════════════════════════════════════════════════╗
║                 RAFSAN-X // CONTROL CENTER                 ║
╠════════════════════════════════════════════════════════════╣
║  CORE       :: WHATSAPP AUTOMATION / BAILEYS                ║
║  RELEASE    :: 3.0.0                                        ║
║  COMMANDS   :: LIVE REGISTRY COUNT                         ║
║  PREFIX     :: .                                            ║
║  SECURITY   :: OWNER + GROUP ROLE CHECKS                    ║
║  MODULES    :: MODULAR COMMAND PACKS                       ║
║  STATUS     :: SOURCE CONFIGURED • LIVE PAIRING NOT CLAIMED ║
╚════════════════════════════════════════════════════════════╝
```

**FAST • MODULAR • CONFIGURABLE • PERMISSION-AWARE**

[Repository](https://github.com/mmd419350-pixel/RAFSAN-X-3.0) · [Issues](https://github.com/mmd419350-pixel/RAFSAN-X-3.0/issues) · [Actions](https://github.com/mmd419350-pixel/RAFSAN-X-3.0/actions)

</div>

---


### 🎧 MEDIA / DOWNLOAD COMMANDS

- `.play <song name>` — YouTube search + audio delivery with Casper/Keith API fallbacks.
- `.yta <YouTube URL>` / `.ytv <YouTube URL>` — public YouTube audio/video.
- `.ytsearch <query>` — find a public YouTube result.
- `.fb`, `.ig`, `.tt`, `.spotify`, `.sc`, `.pin` — public media links from Facebook, Instagram posts/reels, TikTok, Spotify, SoundCloud and Pinterest.
- `.mediahelp` — show media command help.

The media client uses multiple endpoint variants, request timeouts, HTTPS-only media URLs, and upload-size caps. Third-party API uptime and platform availability cannot be guaranteed. Private posts and private stories are not supported; only use media you have permission to use.

## 🧬 SYSTEM OVERVIEW

RAFSAN-X 3.0 is a modular WhatsApp bot. Its command registry builds the live menu from the loaded modules, so the menu reflects registered commands instead of a manually typed list.

> [!IMPORTANT]
> The live command registry calculates the exact primary-command count at startup and in `.menu`. Aliases are shortcuts and are not counted separately. A command appearing in the menu confirms registration—not that every external network service or WhatsApp permission is currently available. Pairing and live group behaviour still need testing on the user's own WhatsApp account.

## ⚡ COMMAND MATRIX

The exact primary-command count is generated from the live registry and shown by `.menu` and at startup. Aliases are shortcuts and are not counted as separate commands. The registry is the source of truth; this README groups major features by category rather than keeping a stale manual total.

### 🛡️ Group protection and administration

**Group status / moderation**
- `.groupstatus` — inspect protection switches and slowmode.
- `.grouphealth`, `.groupaudit`, `.groupinfo` — group health and metadata summaries.
- `.groupmembers`, `.groupadmins`, `.admins`, `.adminlist` — member and admin directories.
- `.kick`, `.promote`, `.demote` — moderate one selected member.
- `.kickall CONFIRM` — bot-owner-only removal of non-admin members, with confirmation.
- `.kickadmins REMOVE ADMINS` — bot-owner-only admin removal; the bot must have creator-level WhatsApp permissions.
- `.warn`, `.warnings`, `.unwarn`, `.resetwarn` — group warning records.
- `.delete` / `.del` — delete one replied group message when the bot has admin permission.
- `.lock`, `.unlock`, `.mute`, `.unmute`, `.open`, `.close` — group message permissions.
- `.slowmode 10` / `.slowmode off` — per-member message cooldown.
- `.groupnote`, `.setgroupnote`, `.groupbackup`, `.setrules`, `.rules` — group notes and text settings.

**Protection switches**
- `.antilink on/off` — remove supported WhatsApp invite and wa.me links from non-admin messages.
- `.antispam on/off` and `.antiflood on/off` — basic in-memory rate limiting.
- `.antimedia on/off` — remove media messages from non-admin members.
- `.antiforward on/off` — remove messages carrying a forwarding score.
- `.antimention on/off` — remove messages containing more than five mentions.
- `.welcome on/off`, `.goodbye on/off`, `.setwelcome`, `.setgoodbye` — join/leave messages.

> [!WARNING]
> Bulk moderation can seriously disrupt a group. Use `.kickall` and `.kickadmins` only when you are the authorized group owner and have checked the target list. WhatsApp may reject removals based on its own role hierarchy.

### 💱 Additional GAAJU-inspired utilities

- `.currency <amount> <from> <to>` — convert currencies using a public rate feed.
- `.rates [currency]` — show common exchange rates (defaults to USD).
- `.qr <text or URL>` — create a QR image; can also reply to a text message.
- `.translate <language> <text>` — machine translation; supports common language names and codes.
- `.remind <time> <message>` — set a private reminder (10 seconds to 7 days).
- `.reminders` — list your active reminders.
- `.cancelremind <ID>` — cancel one of your reminders.

Reminder timers are held in memory and will be lost if the bot restarts or goes offline. Currency feeds can be delayed and machine translations may be inaccurate. These services depend on third-party availability.

### 🎮 GAAJU-inspired mini games

- `.rps rock|paper|scissors` — play against the bot.
- `.trivia [category]` — start a multiple-choice question.
- `.triviaanswer A/B/C/D` — answer the active question.
- `.triviaend` — skip the active question.

Trivia questions use the Open Trivia Database. Active rounds are temporary and reset if the bot restarts.

### 🌐 GAAJU-inspired search, utility and notes pack

The reviewed archive contained several useful public-information tools. These were reimplemented for RAFSAN-X's ES-module command system rather than copying its monolithic CommonJS handlers.

- `.dict <word>` — English word definition.
- `.wiki <topic>` — short Wikipedia summary.
- `.country <name>` — public country facts.
- `.github <owner/repository>` — public GitHub repository details.
- `.recipe <meal>` — meal ingredients and recipe instructions.
- `.numfact <number|random>` — number trivia.
- `.weather <city>` — current weather via Open-Meteo.
- `.worldclock <IANA timezone>` — local time in a time zone (example: `.worldclock Asia/Dhaka`).
- `.age YYYY-MM-DD` and `.countdown YYYY-MM-DD` — date calculations.
- `.addnote <text>`, `.getnotes`, `.delnote <number>`, `.delallnotes` — private notes scoped to the sender's WhatsApp number, stored locally.

External search commands depend on their public upstream services and may be temporarily unavailable. Notes are stored in the bot's local `data/bot.json`; protect that file and the hosting account.

### 🧰 GitHub archive tools

| Command | Usage | Result |
|:--|:--|:--|
| `.gitclone1` | `.gitclone1 owner/repository` | Download the public repository's default-branch ZIP |
| `.gitclone2` | `.gitclone2 owner/repository branch` | Download a selected public branch ZIP |
| `.gitclone3` | `.gitclone3 https://github.com/owner/repository` | Download from a GitHub repository URL |

- Only public repositories are supported.
- Archive downloads are limited to **12 MB** by this bot command.
- These commands download source archives; they do not execute, install, or deploy code.
- Review downloaded code before running it. A GitHub repository is not automatically trustworthy.

### 🤖 Automation and advanced protection

- `.autoreact on/off`, `.setreact ❤️` — automatic reactions and custom emoji.
- `.autotyping on/off/status` — owner-controlled typing presence before command replies.
- `.addreply keyword | response`, `.delreply keyword`, `.listreply` — keyword-based auto replies.
- `.addbadword`, `.delbadword`, `.listbadwords`, `.antibadword on/off` — group word filter.
- `.antisticker`, `.antitag`, `.antidemote`, `.antipromote` — group protections (requires bot admin rights).
- `.upponnas`, `.romanticstory`, `.darkromance` — short, non-explicit fictional story prompts.
- Additional text, calculator, conversion and fun tools are listed in the live `.menu`.

### 🎨 Media tools

- `.sticker` — create a sticker from a replied image.
- `.toimg` — convert a replied static sticker to PNG.
- `.mediainfo`, `.fileinfo`, `.imageinfo`, `.audioinfo`, `.videoinfo`, `.stickerinfo` — inspect available metadata from replied media.
- `.play` / `.song` — search YouTube and attempt to send audio; availability depends on the upstream provider.

### 🧠 Text, conversion and network tools

- Text: `.textstats`, `.readingtime`, `.slug`, `.initials`, `.randomcase`, `.rot13`, `.caesar`, `.binarytext`, `.unbinary`, `.wordfrequency`.
- Conversion: `.temperature`, `.kmconvert`, `.kgconvert`, `.percentage`, `.discount`, `.units`, `.roman`.
- Data: `.jsoncheck`, `.jsonpretty`, `.jsonmin`, `.base64`, `.urlencode2`, `.urldecode`, `.md5`, `.sha1`, `.sha256`, `.uuidgen`.
- Network: `.domaincheck` checks public IPv4 DNS records for a domain.
- Fun: `.ship`, `.match`, `.fliptext`, `.mock`, `.clap`, `.shrug`, `.tableflip`, `.randomemoji`, `.fortune`, `.yesno`.

### 📚 Existing command packs

**Core / owner / group:** `.menu`, `.ping`, `.owner`, `.about`, `.runtime`, `.prefix`, `.setprefix`, `.groupinfo`, `.admins`, `.antilink`, `.antispam`, `.welcome`, `.goodbye`, `.groupstatus`, `.autoreply`, `.setautoreply`, `.mode`, `.bot`, `.bestfriend`.

**Utility:** `.time`, `.date`, `.coinflip`, `.dice`, `.quote`, `.riddle`, `.answer`, `.reverse`, `.uppercase`, `.lowercase`, `.wordcount`.

**Advanced group/media:** `.kick`, `.promote`, `.demote`, `.groupname`, `.groupdesc`, `.grouplink`, `.revokelink`, `.mute`, `.unmute`, `.tagadmins`, `.sticker`, `.toimg`, `.play`.

**Extended pack (37):** `.alive`, `.echo`, `.perf`, `.charcount`, `.counttext`, `.alternating`, `.anagram`, `.average`, `.median`, `.binary`, `.decimal`, `.hexadecimal`, `.octal`, `.factorial`, `.fibonacci`, `.gcd`, `.lcm`, `.primecheck`, `.palindrome`, `.randomnumber`, `.reverseword`, `.sentencecase`, `.titlecase`, `.smallcaps`, `.timestamp`, `.today`, `.tomorrow`, `.yesterday`, `.month`, `.year`, `.uuidgen`, `.base64`, `.urlencode2`, `.urldecode`, `.md5`, `.sha1`, `.sha256`.

**Safe pack (21):** `.linecount`, `.textwords`, `.dedupe`, `.sorttext`, `.shuffletext`, `.jsonpretty`, `.jsonmin`, `.morse`, `.unmorse`, `.percentage`, `.discount`, `.roman`, `.distance`, `.units`, `.8ball`, `.joke`, `.fact`, `.goodnight`, `.quote2`, `.why`, `.teddy`.

**Bunny-inspired pack (24):** `.activity`, `.admincount`, `.membercount`, `.groupowner`, `.myrole`, `.announce`, `.open`, `.close`, `.tagall`, `.rules`, `.setrules`, `.calc`, `.circle`, `.url`, `.compliment`, `.roastme`, `.truth`, `.dare`, `.wouldyou`, `.uptime`, `.version`, `.botinfo`, `.setwelcome`, `.setgoodbye`.

**Feature pack (20):** `.grouphealth`, `.antiflood`, `.groupnote`, `.setgroupnote`, `.poll`, `.choose`, `.team`, `.decision`, `.textborder`, `.emojimix`, `.hexcolor`, `.passwordgen`, `.wordoftheday`, `.groupwelcome`, `.groupgoodbye`, `.adminlist`, `.mediainfo`, `.quoteformat`, `.serverstatus`, `.mysettings`.

## ✨ FEATURE MAP

- **Dynamic command registry:** command packs are imported from `src/commands/core.js`; `.menu` is generated from the registry.
- **Pairing and sessions:** Baileys pairing-code flow and local credentials in `.auth/`.
- **Reconnect:** connection-state handler retries after non-logout disconnects.
- **Group moderation:** selected-member actions use group-role and bot-role checks.
- **Local persistence:** bot settings and group settings are stored in JSON files under `data/`.
- **GitHub archives:** public source ZIP downloads only; no remote code execution.
- **No fabricated integrations:** AI providers, social-media downloaders, status scraping, private-account access and View Once bypass are not claimed as features.

### Bot access modes

Owner-only command: `.mode` (aliases: `.botmode`, `.setmode`). Run it without an argument to view the current mode.

- `.mode public` — commands available in groups and DMs.
- `.mode groups` — commands available in group chats only.
- `.mode dms` — commands available in private chats only.
- `.mode admins` — only group admins and the bot owner can run commands.
- `.mode private` / `.mode silent` — only the bot owner can run commands.
- `.mode default` — reset to public mode.

The owner can always use commands in every mode. The selected mode is saved in the bot data store and survives restarts.

### ✍️ Text font tools

- `.font <style> <text>` — convert Latin letters and digits to Unicode styles: bold, italic, bolditalic, script, fraktur, double, monospace, sansbold, circle, fullwidth.
- `.allfont <text>` — preview the text in every supported style.

### 📦 Developer tools

- `.npm <package-name>` — look up public npm package metadata, latest version, license, homepage and repository.

### 👥 Group join requests

- `.joinrequests` — list pending join requests (group admins only; phone identifiers are masked).
- `.acceptrequest <token>` / `.rejectrequest <token>` — approve or reject one selected request using its displayed token. No bulk action is provided.

### 🔒 View Once command policy

- `.vv` / `.viewonce` / `.vo` displays safe usage guidance only. It does not download, copy or repost View Once media. Ask the sender to resend the media normally if you need a copy.

### 🧮 Calculator safety

- `.calc` evaluates basic arithmetic using a restricted parser (`+`, `-`, `*`, `/`, `%`, parentheses). It does not use JavaScript `eval` or `Function`.

## 🚀 INSTALLATION

### Requirements
- Node.js 22.9+ (LTS recommended)
- npm
- A WhatsApp account you own or are authorized to link

### Setup

```bash
git clone https://github.com/mmd419350-pixel/RAFSAN-X-3.0.git
cd RAFSAN-X-3.0
npm install
cp .env.example .env
```

Edit `.env`, then run:

```bash
npm run check
npm test
npm start
```

### Pair WhatsApp

1. Open the project `.env` file (copy `.env.example` if it does not exist).
2. Set `PAIRING_NUMBER=8801XXXXXXXXX` to the WhatsApp number you want to link. Use country code `880` and remove the first local `0`.
3. Set `OWNER_NUMBER=8801XXXXXXXXX` to the owner number for owner-only commands. If `PAIRING_NUMBER` is blank, it falls back to `OWNER_NUMBER`.
4. Start the bot and wait for the pairing code in your own terminal.
5. Open WhatsApp → **Linked Devices** → **Link a Device** → **Link with phone number instead**.
6. Enter the code shown by your own bot process.

Keep the pairing code private. The session is stored in `.auth/`; do not upload or share it.

## 🔧 CONFIGURATION

| Variable | Purpose | Default |
|:--|:--|:--|
| `BOT_NAME` | Bot display name | `RAFSAN-X 3.0` |
| `PREFIX` | Command prefix | `.` |
| `OWNER_NAME` | Owner label | `RAFSAN X` |
| `ADMIN_NAME` | Admin label | `NOT SET` |
| `OWNER_NUMBER` | Owner identity for owner-only commands | Empty |
| `PAIRING_NUMBER` | Number to link with WhatsApp; blank reuses OWNER_NUMBER | Empty |
| `TIMEZONE` | Time zone | `Asia/Dhaka` |
| `LANGUAGE` | Menu language setting | `en` |
| `BOT_MODE` | `private` or `public` | `private` |
| `MENU_MEDIA` | `image`, `video` or `text` | `image` |
| `MENU_IMAGE_URL` | Menu image URL | Repository artwork |
| `MENU_VIDEO_URL` | Direct MP4 URL | Empty |
| `LOG_LEVEL` | Pino log level | `silent` |

For a Bangladesh owner number, use country code `880` and omit the first local zero. Enter digits only.

## 🧪 PROJECT CHECKS

```bash
npm run check
npm test
npm run menu
```

GitHub Actions results are shown in the [Actions tab](https://github.com/mmd419350-pixel/RAFSAN-X-3.0/actions). A syntax check does not replace live WhatsApp testing.

## 🖥️ HOSTING

- Startup command: `npm start`
- Use Node.js 22.9+ (LTS recommended).
- Keep `.auth/` and `data/` persistent between restarts.
- Do not run multiple bot instances against the same session folder.
- Keep `.env`, pairing codes and credentials out of Git.

## 🔐 SECURITY / PRIVACY

- Never commit `.env`, `.auth/`, pairing codes, API keys or private phone numbers.
- Only link accounts you own or have permission to manage.
- Use moderation commands only when authorized by the group.
- Downloaded GitHub archives are untrusted source code; inspect before running.
- This bot does not provide hidden tracking, private-account snooping, status scraping or View Once bypass.
- Respect platform terms, group rules and third-party copyright.

## ⚠️ KNOWN LIMITATIONS

- WhatsApp does not provide this bot with a separate group Story/Status feed. `.groupstorystatus` explains that limitation; it does not delete a nonexistent group story.
- Anti-spam and anti-flood are basic in-memory rate checks; cooldown history resets when the process restarts.
- Anti-forward depends on forwarding metadata being present in the message payload.
- Media and word moderation need the bot to be a group admin and may not cover every message type.
- Anti-demote / anti-promote attempt to reverse role changes; WhatsApp role hierarchy may prevent reversal.
- Antistatus is intentionally not implemented: status posts are not a group feed and should not be silently monitored.
- GitHub archive commands only download public repository ZIP files and have a 12 MB cap.
- YouTube audio retrieval may fail due to upstream changes, network restrictions or provider availability.
- Baileys compatibility can change when WhatsApp updates its web protocol.
- Live WhatsApp pairing and every group command still require real-device testing.

## 📁 SYSTEM MAP

```text
src/
 ├─ commands/
 │   ├─ core.js
 │   ├─ utility.js
 │   ├─ advanced.js
 │   ├─ bunny-pack.js
 │   ├─ extended-pack.js
 │   ├─ safe-pack.js
 │   ├─ feature-pack.js
 │   ├─ mega-pack.js
 │   ├─ automation-pack.js
 │   ├─ media-pack.js
 │   ├─ gaaju-inspired-pack.js
 │   ├─ gaaju-games-pack.js
 │   ├─ gaaju-utility-pack.js
 │   ├─ vv-pack.js
 │   ├─ font-pack.js
 │   ├─ npm-pack.js
 │   ├─ join-requests-pack.js
 │   └─ registry.js
 ├─ menu/
 │   └─ renderer.js
 ├─ whatsapp/
 │   └─ connection.js
 ├─ store/
 │   └─ json-store.js
 └─ index.js
assets/
.github/workflows/
README.md
```

---

<div align="center">

### ⚡ RAFSAN-X 3.0 // END OF TRANSMISSION

**BUILT TO BE MODULAR • BUILT TO BE REVIEWED**

[OPEN REPOSITORY](https://github.com/mmd419350-pixel/RAFSAN-X-3.0)

<sub>Personal and authorized use only.</sub>

</div>
