# Reachly — Startup Outreach Workspace

Reachly is a full-stack prototype for thoughtful cold outreach to Indian startups. It takes a candidate profile, ranks a curated company pool using transparent heuristics, creates editable introduction drafts, and records safe test-send events.

## What works
- Profile editor with skills, interests, education, experience and location.
- PDF/TXT resume text extraction (local server-side parsing; no external AI API).
- 18-company India startup research sample, searchable and filterable.
- Explainable match score based on profile-to-company tag overlap.
- Company detail panel with source/status transparency for founder contact research.
- Personalised email draft generator using only supplied profile and company facts.
- Draft persistence, simulated test-send and outreach status tracking.
- Responsive UI for desktop and mobile widths.

## Run locally
Requirements: Node.js 18+ and npm.

```bash
npm install
npm run dev
```

Open:
- Frontend: http://localhost:5173
- API health: http://localhost:5000/api/health

The app starts with a demo profile. Edit it in **My profile** before generating drafts.

## Important safety/data notes
- No email is delivered. The test-send endpoint only records a local event.
- Test-send accepts only addresses containing `test` or `example`.
- The startup list is a manually curated research sample. It does **not** claim to contain verified founder identities or personal email addresses.
- Visit the official company website listed on each record and independently verify current company/founder details before real outreach.
- Do not scrape sites against their terms. This assignment explicitly says not to contact real founders.

## Architecture
- React + Vite frontend.
- Express REST API.
- JSON files for the small demo database (profile, startup sample, drafts and outreach log).
- `pdf-parse` and Multer for local resume text extraction.
- Matching is a deterministic, explainable baseline; no hosted model or API key is needed.

## Main folders
```text
src/                  React app and styles
server/index.js       Express API and matching logic
server/data/          JSON database and startup sample
docs/                 Methodology and walkthrough notes
```

## Production next steps
Replace JSON storage with PostgreSQL, add authentication and per-user data isolation, use a verified enrichment workflow with source URLs and timestamps, add a compliant email-verification provider, and integrate an email provider only after explicit user confirmation and unsubscribe/compliance safeguards.

## Deploy on Render (single service)
1. Push this folder to a new GitHub repository.
2. In Render, create **New → Web Service** and connect the repository.
3. Build command: `npm install && npm run build`
4. Start command: `npm start`
5. Choose the free/available instance type if offered. No API keys or environment variables are required for the demo.
6. After deploy, open the Render URL. The Express server serves both the React frontend and `/api/*` routes.

For local development, `npm run dev` still starts Vite and Express separately.
