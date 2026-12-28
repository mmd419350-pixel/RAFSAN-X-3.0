# RAFSAN-X 3.0

A modular Node.js WhatsApp bot foundation using the Baileys WhatsApp Web library.

## Current implemented foundation

- WhatsApp connection bootstrap with saved local auth state and pairing-code support.
- Reconnect handling and credential persistence.
- Command registry with aliases and a dynamic menu count.
- Owner/private mode, configurable prefix, simple auto-reply.
- Group information and admin listing.
- Group toggles for anti-link, basic anti-spam rate limiting, welcome, and goodbye messages.
- JSON-backed local settings.

The project is still under active development. Implemented modules include basic utilities and games, single-member group moderation, group settings, image-to-sticker and static-sticker-to-PNG conversion, and YouTube audio search/download via the `.play` command. YouTube playback depends on upstream availability and may occasionally be rate-limited. AI, social-platform downloaders, advanced search, upload hosting, and animated/video sticker conversion are not included yet.

## Requirements

- Node.js 20 or newer
- npm
- A WhatsApp account that you are authorized to link

## Setup

1. Clone this repository.
2. Copy `.env.example` to `.env`.
3. Set `OWNER_NUMBER` to the bot owner's number in international format, digits only (for example, Bangladesh numbers start with 880).
4. Run `npm install`.
5. Run `npm start`.
6. Enter the pairing code shown in the terminal in WhatsApp: Settings → Linked Devices → Link a Device → Link with phone number instead.

On the next start, the saved `.auth` session is reused. Never upload or share the `.auth` directory.

## Commands

```bash
npm start
npm run menu
npm test
npm run check
```

## Configuration

Edit local `.env` values for bot name, prefix, owner/admin display labels, owner number, timezone, language, and default mode.

Do not commit real phone numbers, WhatsApp session data, API keys, passwords, or other credentials. The repository ignores `.env`, `.auth/`, and local JSON runtime data.

## Security notes

- Owner commands require the configured owner number.
- Group setting commands require a group admin or the configured owner.
- Anti-link removal requires the bot to be a group admin.
- Use group moderation only with the group's consent and applicable rules.
- Avoid sharing pairing codes or session files.
