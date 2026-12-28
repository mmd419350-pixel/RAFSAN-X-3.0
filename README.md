# RAFSAN-X 3.0

A modular starter foundation for the RAFSAN-X 3.0 WhatsApp bot project.

## Current status

This repository currently contains the configuration layer, a command catalog, a styled text-menu renderer, and starter tests. It is **not yet connected to WhatsApp**; pairing, message transport, command handlers, and deployment configuration still need to be implemented and tested.

## Requirements

- Node.js 20 or newer
- npm

## Setup

1. Clone this repository.
2. Copy `.env.example` to `.env`.
3. Adjust the display settings in `.env`.
4. Install dependencies (there are no runtime dependencies in this starter yet).

## Commands

```bash
npm start
npm run menu
npm test
```

## Configuration

The sample environment file contains non-secret defaults for the bot name, command prefix, owner/admin display labels, timezone, language, and mode.

Do not commit real phone numbers, WhatsApp session data, API keys, passwords, or other credentials. Keep private values in your local `.env` file and ensure it is ignored by Git.

## Development notes

- The menu command count is generated from the registered command catalog; it does not claim an unimplemented command total.
- Add a command to the catalog only when its handler is implemented.
- Keep owner-only and group-admin actions protected by explicit role checks.
- Test each feature before enabling it in a live group.
