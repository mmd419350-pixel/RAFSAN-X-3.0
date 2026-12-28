# ⚡ RAFSAN-X 3.0

A modular WhatsApp bot built with Node.js and Baileys. This repository is an active project: the command menu is generated from the commands that are actually registered at runtime.

> **Important:** Not every command shown in inspiration menus is implemented. The live `.menu` output is the authoritative list. Commands requiring third-party APIs are not advertised as working until their integrations are configured and tested.

## Features currently implemented

- WhatsApp pairing-code login and saved local session credentials.
- Automatic reconnect handling and readable terminal connection messages.
- Dynamic command registry, aliases, and generated command menu.
- Owner-only public/private mode, prefix and auto-reply controls.
- Group information, member/admin counts, role display, rules and welcome/goodbye text.
- Group admin controls: kick, promote, demote, group name/description, invite link reset, announcement mode and admin/member mentions.
- Group anti-link and basic anti-spam toggles, welcome and goodbye toggles.
- Text utilities, number conversions, date/time, hashes, JSON formatting, Morse code and simple calculations.
- Sticker creation from replied images and static sticker-to-PNG conversion.
- YouTube search/audio command `.play` (subject to provider availability, copyright and platform restrictions).

## Requirements

- Node.js 20+ (Node 22 LTS is recommended for current dependency compatibility)
- npm
- A WhatsApp account that you own or are authorized to link

## Local setup

1. Clone the repository:
   ```bash
   git clone https://github.com/mmd419350-pixel/RAFSAN-X-3.0.git
   cd RAFSAN-X-3.0
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env` and edit the values:
   ```bash
   cp .env.example .env
   ```
4. Start the bot:
   ```bash
   npm start
   ```
5. When a pairing code appears in the terminal, open WhatsApp → **Linked Devices** → **Link a Device** → **Link with phone number instead**, then enter the code.

After a successful link, the credentials are stored in the local `.auth/` directory and reused on restart. Do not delete `.auth/` unless you intentionally want to pair again.

## Configuration

| Variable | Purpose | Default |
|---|---|---|
| `BOT_NAME` | Bot display name | `RAFSAN-X 3.0` |
| `PREFIX` | Command prefix | `.` |
| `OWNER_NAME` | Owner display label | `RAFSAN X` |
| `ADMIN_NAME` | Admin display label | `NOT SET` |
| `OWNER_NUMBER` | Owner number, country code + digits only | empty |
| `TIMEZONE` | Time zone | `Asia/Dhaka` |
| `LANGUAGE` | Menu language setting | `en` |
| `BOT_MODE` | `private` or `public` | `private` |
| `MENU_MEDIA` | `image`, `video` or `text` | `image` |
| `MENU_IMAGE_URL` | Menu image URL | repository artwork |
| `MENU_VIDEO_URL` | Direct MP4 URL when video mode is selected | empty |
| `LOG_LEVEL` | Pino log level | `silent` |

The owner number must be entered in international format with digits only. For Bangladesh, use the country code `880` and omit the leading local zero. Do not add spaces or a plus sign.

## Commands

Use `.menu` in WhatsApp to see all registered commands and aliases. Common commands include:

### General and owner
- `.menu`, `.ping`, `.alive`, `.about`, `.runtime`, `.uptime`, `.version`, `.botinfo`
- `.prefix`, `.setprefix`, `.mode public|private`
- `.autoreply on|off`, `.setautoreply <text>`

### Group
- `.groupinfo`, `.admins`, `.admincount`, `.membercount`, `.groupowner`, `.myrole`
- `.antilink on|off`, `.antispam on|off`, `.welcome on|off`, `.goodbye on|off`, `.groupstatus`
- `.kick`, `.promote`, `.demote` (reply to or mention one member)
- `.groupname`, `.groupdesc`, `.grouplink`, `.revokelink`, `.mute`, `.unmute`
- `.tagadmins`, `.tagall`, `.announce`, `.open`, `.close`, `.rules`, `.setrules`

### Media and music
- `.sticker` (reply to an image)
- `.toimg` (reply to a static sticker)
- `.play <song name>` (YouTube availability may vary)

### Utilities
- `.time`, `.date`, `.calc`, `.circle`, `.distance`, `.units`
- `.reverse`, `.uppercase`, `.lowercase`, `.wordcount`, `.linecount`, `.textwords`
- `.jsonpretty`, `.jsonmin`, `.morse`, `.unmorse`, `.base64`, `.urlencode2`, `.urldecode`
- `.binary`, `.decimal`, `.hexadecimal`, `.octal`, `.roman`
- `.average`, `.median`, `.percentage`, `.discount`, `.factorial`, `.fibonacci`, `.gcd`, `.lcm`, `.primecheck`
- `.md5`, `.sha1`, `.sha256`, `.uuidgen`, `.timestamp`

## Running checks

```bash
npm run check
npm test
npm run menu
```

GitHub Actions runs the project checks on pushes and pull requests. A successful syntax check does not replace a live WhatsApp pairing and command test.

## Hosting

The project can run on a Node.js hosting panel that supports persistent storage and long-running processes. Set the startup command to `npm start`, use Node.js 22 LTS if available, and make sure the `.auth/` directory persists between restarts. Do not run multiple bot instances using the same session directory.

## Session and connection messages

The terminal displays messages for:
- Starting and checking saved session credentials.
- Connecting to WhatsApp.
- Pairing-code request and pairing instructions.
- Successful connection and local credential persistence.
- Connection close, logged-out session and reconnect attempts.

Pairing codes are temporary authentication secrets. Enter them only in the official WhatsApp Linked Devices screen. Never send them to another person, paste them into public chats, or commit them to GitHub.

## Security and privacy

- Keep `.env`, `.auth/`, API keys and personal phone numbers private.
- Never upload session credentials or pairing codes.
- Only link accounts you own or have permission to manage.
- Group moderation commands require appropriate group permissions and should follow group rules.
- The bot does not provide hidden tracking, private-account snooping or View Once bypass features.
- Review third-party API terms and copyright rules before enabling media services.

## Known limitations

- AI models, social-media downloaders, image-generation services, external upload hosts, and several commands from the example Bunny-XMD / RAFSAN-X menus are not integrated in this foundation.
- YouTube audio retrieval can fail due to provider changes, network limits or regional restrictions.
- Anti-spam is a basic rate limiter, not a complete moderation/security product.
- WhatsApp may change its unofficial Web client protocol; Baileys compatibility can be affected.
- Pairing and reconnect behavior must be verified on the actual hosting environment.

## Project

Repository: https://github.com/mmd419350-pixel/RAFSAN-X-3.0

Built for personal and authorized use. Contributions should include tests and must not expose credentials.
