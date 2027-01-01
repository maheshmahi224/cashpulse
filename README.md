# CashPulse

> AI-powered financial intelligence for small and medium businesses.

## Overview

CashPulse is a full-stack (MERN-style) platform aimed at Indian SMBs: upload business data (sales, expenses, inventory, receivables — Excel test files are included under `server/test/`), then view a financial dashboard, cash-flow forecast, health/runway metrics and AI-generated analysis. The repo already contains extensive docs (`README.md`, `QUICK_START.md`, `TECHSTACK.md`, `SYSTEM_DOCUMENTATION.md`, `DEPLOYMENT.md`); this README is a concise, honest summary of what that code and documentation describe. The bundled spreadsheets are **test/demo data** (323 sales, 195 expenses, 42 inventory, 23 receivables records per `QUICK_START.md`), not real business data.

## Features

- Financial dashboard: health status, cash runway and cash-flow forecast chart
- Income and expenses views over uploaded transactions, with categories
- Excel upload flow for sales / expenses / inventory / receivables
- AI analysis page with pre-built prompts and custom questions (LangChain agent + OpenRouter LLMs, per `TECHSTACK.md`)
- Anomaly detection and key-metric tracking (per existing README)
- What-if simulations such as delaying payables / collecting receivables
- Auth with per-user data; auto-upload script for test data (`server/scripts/autoUploadTestData.js`)

## Tech stack

- Frontend: React (Vite) + Tailwind CSS (`client/`)
- Backend: Node.js + Express (`server/`, entry `server/server.js`)
- Database: MongoDB Atlas (models under `server/models/`)
- AI: LangChain agent with tool-calling over business data, OpenRouter-hosted LLMs
- Deployment config for Vercel (client/server `vercel.json`) and Render (per existing README); PowerShell helper scripts for local restarts

## Project structure

```text
client/          React + Vite frontend (own package.json)
server/
  server.js      Express entry point
  agent/         AI agent / tool-calling layer
  controllers/ routes/ middleware/ models/ config/
  scripts/       test-data generation and auto-upload
  test/          demo Excel files (test data)
README.md, QUICK_START.md, TECHSTACK.md,
SYSTEM_DOCUMENTATION.md, DEPLOYMENT.md, doc.md
```

## Getting started

Prerequisites: Node.js 18+, a MongoDB Atlas (or local MongoDB) connection string, and an OpenRouter API key for AI features. Copy `server/.env.example` (and the client's env example) to `.env` and fill in your own values — never commit real secrets.

```bash
# Terminal 1 — API server
cd server
npm install
npm run dev

# Terminal 2 — web client
cd client
npm install
npm run dev
```

Then open http://localhost:5173. To load the bundled demo data: `cd server && node scripts/autoUploadTestData.js` (see `QUICK_START.md` for the demo login it creates — change/remove it outside local testing).

## Usage

Register or log in, go to **Upload Data**, upload the four spreadsheets (or your own in the same format), then use **Dashboard** for forecast/runway, **Income**/**Expenses** for transactions, and **AI Analysis** for prompted or free-form questions about the uploaded data.

## Roadmap / ideas

- Harden auth and remove demo credentials from docs for production
- Add automated tests for forecast/agent tools
- Document API endpoints in one place (existing README has a reference section)
- Add screenshots/GIF of the dashboard with demo data clearly labelled

## Author

Built by **S. Maheshwara Chary** — [github.com/maheshmahi224](https://github.com/maheshmahi224)

## Licence

MIT — see [LICENSE](LICENSE).
