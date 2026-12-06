# Baddiexx

WhatsApp multi-device bot built with Baileys, with optional Telegram owner controls and a private dashboard.

## Requirements
- Node.js 20+
- A WhatsApp account you own or are authorized to link
- Telegram bot token (optional)

## Setup
1. Run `npm install`.
2. Copy `.env.example` to `.env`.
3. Set `OWNER_NUMBERS` to comma-separated WhatsApp numbers with country code, without plus signs.
4. Set `TELEGRAM_BOT_TOKEN` and numeric `TELEGRAM_OWNER_IDS` to enable Telegram control.
5. Set a strong `DASHBOARD_PASSWORD`.
6. Run `npm start`.

## Telegram
- `/pair <session_id> <phone_with_country_code>`
- `/status`
- `/stop <session_id>`

Example: `/pair primary 2348012345678`. Replace the example with a number you own or are authorized to link. Enter the returned code in WhatsApp → Linked devices → Link with phone number.

## WhatsApp commands
- `.menu`
- `.ping`
- `.status` (owner only)

Add commands as modules under category folders in `Commands/`, exporting `name` and async `execute(context)`.

## Security
Never commit `.env` or session credentials. Restrict Telegram owner IDs. Keep the dashboard on localhost unless protected by HTTPS and network access controls. Only link accounts you own or are authorized to administer.

## Render deployment
Create a Render **Web Service** connected to this repository. Use build command `npm install` and start command `npm start`. The dashboard binds to `0.0.0.0` and uses Render's injected `PORT` automatically. Set `DASHBOARD_PASSWORD`, `TELEGRAM_BOT_TOKEN`, and `TELEGRAM_OWNER_IDS` in Render Environment. Do not set `DASHBOARD_HOST` to `127.0.0.1` on Render.
