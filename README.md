<div align="center">

# ⚡ RAFSAN-X 3.0

### `[ SYSTEM ONLINE • WHATSAPP AUTOMATION ]`

**A modular WhatsApp bot built with Node.js + Baileys**

[![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![WhatsApp](https://img.shields.io/badge/WhatsApp-Baileys-25D366?style=for-the-badge&logo=whatsapp&logoColor=white)](https://whatsapp.com/)
[![Commands](https://img.shields.io/badge/COMMANDS-145-00E5FF?style=for-the-badge)](#-command-dashboard)
[![Status](https://img.shields.io/badge/PROJECT-MODULAR-8A2BE2?style=for-the-badge)](#-features)

```text
╔══════════════════════════════════════════════╗
║             RAFSAN-X 3.0 // CORE             ║
║  STATUS    : ONLINE-READY                    ║
║  ENGINE    : NODE.JS + BAILEYS                ║
║  PREFIX    : .                                ║
║  COMMANDS  : 145 REGISTERED                   ║
║  ACCESS    : OWNER / GROUP PERMISSIONS        ║
╚══════════════════════════════════════════════╝
```

**FAST • MODULAR • CONFIGURABLE • SECURITY-AWARE**

</div>

---

## 🧩 SYSTEM OVERVIEW

RAFSAN-X 3.0 is a modular WhatsApp automation project. Commands are registered from separate command packs and the WhatsApp `.menu` is generated from the actual runtime registry.

> [!IMPORTANT]
> **145 primary commands** are currently registered in the source command packs (aliases are shortcuts and are not counted separately). The live `.menu` is the final authority after the bot starts successfully. Features requiring external services are not described as active until their integrations are added and tested.

## 📊 COMMAND DASHBOARD

| Command pack | Registered commands |
|:--|--:|
| Core / owner / group settings | 19 |
| General utilities and mini-games | 11 |
| Group actions, stickers and music | 13 |
| Extended text, math, date and hash tools | 37 |
| Safe utility and fun pack | 21 |
| Bunny-XMD inspired group, tools and fun pack | 24 |
| Uncommon group, media, fun and utility pack | 20 |
| **TOTAL** | **145** |

### 🧰 What has been added

**Extended pack — 37 commands**

`alive`, `echo`, `perf`, `charcount`, `counttext`, `alternating`, `anagram`, `average`, `median`, `binary`, `decimal`, `hexadecimal`, `octal`, `factorial`, `fibonacci`, `gcd`, `lcm`, `primecheck`, `palindrome`, `randomnumber`, `reverseword`, `sentencecase`, `titlecase`, `smallcaps`, `timestamp`, `today`, `tomorrow`, `yesterday`, `month`, `year`, `uuidgen`, `base64`, `urlencode2`, `urldecode`, `md5`, `sha1`, `sha256`.

**Safe pack — 21 commands**

`linecount`, `textwords`, `dedupe`, `sorttext`, `shuffletext`, `jsonpretty`, `jsonmin`, `morse`, `unmorse`, `percentage`, `discount`, `roman`, `distance`, `units`, `8ball`, `joke`, `fact`, `goodnight`, `quote2`, `why`, `teddy`.

**Bunny-inspired pack — 24 commands**

`activity`, `admincount`, `membercount`, `groupowner`, `myrole`, `announce`, `open`, `close`, `tagall`, `rules`, `setrules`, `calc`, `circle`, `url`, `compliment`, `roastme`, `truth`, `dare`, `wouldyou`, `uptime`, `version`, `botinfo`, `setwelcome`, `setgoodbye`.

### ⚙️ Main existing command groups

- **Core:** `.menu`, `.ping`, `.owner`, `.about`, `.runtime`, `.prefix`, `.setprefix`, `.mode`, `.autoreply`, `.setautoreply`.
- **Group:** `.groupinfo`, `.admins`, `.antilink`, `.antispam`, `.welcome`, `.goodbye`, `.groupstatus`, `.kick`, `.promote`, `.demote`, `.groupname`, `.groupdesc`, `.grouplink`, `.revokelink`, `.mute`, `.unmute`, `.tagadmins`.
- **Media:** `.sticker`, `.toimg`, `.play`.
- **General / games / quotes:** `.time`, `.date`, `.coinflip`, `.dice`, `.quote`, `.riddle`, `.answer`, `.bestfriend`, `.bot`.
- **Aliases:** shortcuts such as `.help`, `.commands`, `.p`, `.flip`, `.link`, `.admin`, `.s`, `.img`, `.song`, `.ytaudio`.


### 🧬 Uncommon feature pack — 20 commands

`grouphealth`, `antiflood`, `groupnote`, `setgroupnote`, `poll`, `choose`, `team`, `decision`, `textborder`, `emojimix`, `hexcolor`, `passwordgen`, `wordoftheday`, `groupwelcome`, `groupgoodbye`, `adminlist`, `mediainfo`, `quoteformat`, `serverstatus`, `mysettings`.

- **Group protection:** `.antiflood on/off` now has an incoming-message rate check in the WhatsApp handler; `.grouphealth` summarizes member/admin counts and protection settings.
- **Group collaboration:** `.poll question | option 1 | option 2`, saved group notes, welcome/goodbye previews, admin directory.
- **Uncommon tools:** random team split, choice helper, Unicode text frame, color-code to RGB, locally generated password string and vocabulary drop.
- **Media inspection:** `.mediainfo` reads basic metadata from a replied media message; it does not download or expose private media.

## ✨ FEATURES

- WhatsApp pairing-code connection flow and readable terminal status messages.
- Local session credential persistence in `.auth/`.
- Automatic reconnect handling and connection-state logs.
- Dynamic command registry, aliases and generated command menu.
- Owner-controlled bot mode, prefix and auto-reply settings.
- Group metadata, member/admin counts, role display and saved group rules.
- Permission-checked group moderation and group settings.
- Text processing, number conversion, date/time, JSON, Morse, hashing and calculation tools.
- Sticker creation from a replied image and static sticker-to-PNG conversion.
- YouTube search/audio command (availability depends on the upstream provider).

## 🚀 INSTALLATION

### Requirements
- Node.js 20+ (Node.js 22 LTS recommended)
- npm
- A WhatsApp account you own or are authorized to link

### Setup

```bash
git clone https://github.com/mmd419350-pixel/RAFSAN-X-3.0.git
cd RAFSAN-X-3.0
npm install
cp .env.example .env
```

Edit `.env`, then start:

```bash
npm start
```

### WhatsApp pairing
1. Start the bot and wait for the pairing code in the terminal.
2. Open WhatsApp on your phone.
3. Go to **Linked Devices → Link a Device**.
4. Select **Link with phone number instead**.
5. Enter the code shown in your own terminal.

The session is saved locally in `.auth/` and reused on later starts. Keep that folder private.

## 🔧 CONFIGURATION

| Variable | Purpose | Default |
|---|---|---|
| `BOT_NAME` | Bot display name | `RAFSAN-X 3.0` |
| `PREFIX` | Command prefix | `.` |
| `OWNER_NAME` | Owner label | `RAFSAN X` |
| `ADMIN_NAME` | Admin label | `NOT SET` |
| `OWNER_NUMBER` | Owner number (country code + digits) | Empty |
| `TIMEZONE` | Time zone | `Asia/Dhaka` |
| `LANGUAGE` | Menu language setting | `en` |
| `BOT_MODE` | `private` or `public` | `private` |
| `MENU_MEDIA` | `image`, `video` or `text` | `image` |
| `MENU_IMAGE_URL` | Menu image URL | Repository artwork |
| `MENU_VIDEO_URL` | Direct MP4 URL for video mode | Empty |
| `LOG_LEVEL` | Pino log level | `silent` |

For a Bangladesh owner number, use country code `880` and omit the first local zero. Enter digits only—no plus sign or spaces.

## 🧪 PROJECT CHECKS

```bash
npm run check
npm test
npm run menu
```

A successful local check or GitHub Actions run does not replace a real WhatsApp pairing and command-by-command test.

## 🖥️ HOSTING NOTES

The project can run on a Node.js hosting panel that supports persistent storage and long-running processes.

- Startup command: `npm start`
- Use Node.js 22 LTS where available.
- Keep `.auth/` persistent between restarts.
- Do not run multiple instances against the same session directory.

## 🔐 SECURITY & PRIVACY

- Never commit `.env`, `.auth/`, pairing codes, API keys or personal phone numbers.
- A pairing code is a temporary authentication secret. Enter it only in the official WhatsApp Linked Devices flow.
- Only connect accounts you own or have permission to manage.
- Group moderation commands should be used by authorized admins and in line with group rules.
- This project does not implement hidden tracking, private-account snooping or View Once bypass.
- Respect third-party service terms and copyright rules.

## ⚠️ CURRENT LIMITATIONS

The example inspiration menus contain many features that are **not yet integrated** in this repository. In particular, AI chat/image-generation providers, social-media downloaders, external upload hosts and several advanced integrations are not currently advertised as working commands. They must be implemented with legitimate APIs and tested before being added to the live menu.

YouTube audio retrieval may fail because of upstream changes, network restrictions or regional availability. Anti-spam is a basic rate limiter, not a complete security system. Baileys compatibility may change when WhatsApp updates its web protocol.

## 📁 REPOSITORY STRUCTURE

```text
src/
 ├─ commands/
 │   ├─ core.js
 │   ├─ utility.js
 │   ├─ advanced.js
 │   ├─ extended-pack.js
 │   ├─ safe-pack.js
 │   ├─ bunny-pack.js
 │   └─ registry.js
 ├─ menu/
 ├─ whatsapp/
 ├─ store/
 └─ index.js
assets/
.github/workflows/
README.md
package.json
```

---

<div align="center">

### ⚡ RAFSAN-X 3.0 // END OF TRANSMISSION

**FAST • STABLE • MODULAR**

Repository: [mmd419350-pixel/RAFSAN-X-3.0](https://github.com/mmd419350-pixel/RAFSAN-X-3.0)

<sub>Built for personal and authorized use.</sub>

</div>
