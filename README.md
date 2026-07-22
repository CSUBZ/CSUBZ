# CSubz VTU Portal

A minimal Node + Express server and static frontend that wraps the CSubz API for balance check, purchasing services, and generating recharge PINs.

Important: move your real API key into a `.env` file and never commit secrets.

## Setup

1. Copy the example env file:
   cp .env.example .env
   Edit `.env` and set `API_KEY` to your CSubz API key.

2. Install dependencies:
   npm install

3. Run locally:
   - Development (auto-restart): npm run dev
   - Production: npm start

4. Open http://localhost:3000

## Project structure

- server.js — Express server and API proxy endpoints
- public/index.html — frontend UI
- public/app.js — frontend JS
- public/styles.css — frontend styles
- .env.example — environment variables example
- package.json — scripts & dependencies

## Notes & Security

- The backend proxies requests to CSubz so your API key remains on the server.
- Do not commit `.env` or your real API key into source control.
- Consider adding request logging and rate-limiting before deploying publicly.
