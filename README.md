# Culinaria — AI Recipe Platform

Generate, discover, and customize recipes with AI.

## Setup (3 steps)

### 1. Install dependencies
```bash
npm install
```

### 2. Add your API keys
Copy the example env file and paste your key:
```bash
cp .env.local.example .env.local
```
Then open `.env.local` and add:

- `ANTHROPIC_API_KEY`: your key from https://console.anthropic.com/api-keys
- `RESEND_API_KEY`: your key from https://resend.com/api-keys
- `FEEDBACK_TO_EMAIL`: the private inbox that should receive feedback

The feedback recipient and Resend key stay on the server and are never sent to the browser. For local testing, Resend supports `onboarding@resend.dev`; set `FEEDBACK_FROM_EMAIL` after verifying your own sending domain.

### 3. Run
```bash
npm run dev
```

Open http://localhost:3000 — done.

---

## Checks

```bash
npm run lint
npm run typecheck
npm test          # unit tests; needs Node 22.6 or newer
npm run build
```

## Project Structure

```
app/
  layout.tsx, page.tsx        Root layout and entry
  error.tsx, not-found.tsx    Crash and 404 screens
  icon.svg, manifest.ts       App icon and web manifest
  api/claude/route.ts         Scoped, rate-limited Claude proxy (key stays server-side)
  api/feedback/route.ts       Private feedback email
components/
  RecipePlatform.tsx          App shell, Generate, Discover, Pantry, Planner, Saved
  NutritionPage.tsx           Nutrition journal
hooks/
  usePersistentState.ts       localStorage-backed state
  useNutritionJournal.ts      Journal, goals and "my foods"
lib/
  nutrition.ts                Goal maths, diary totals, validation (unit-tested)
  foods.ts                    Built-in food list in seven languages
  recipe-api.ts, recipe-pdf.ts, i18n*.ts
tests/                        Node test runner
```

## Features

- **Generate** — Add ingredients, set cuisine, diet, time and skill, and get a full recipe
- **Improve** — One-tap changes, ingredient swaps, manual edits, serving scaling, cook mode, PDF
- **Discover** — 24 curated dishes with cuisine, diet, time and skill filters
- **Pantry** — Track ingredients and generate from what you have
- **Planner** — 7-day plan with targets from your nutrition goals
- **Nutrition** — Food journal: calories and macros, plate balance, water, 7-day history, AI food estimates
- **Saved** — Keep, reopen and edit favorite recipes
- **7 languages** and a night mode
- **Private feedback** — Send a note to the owner without exposing the recipient email

Everything a visitor saves stays in their browser (localStorage). There are no accounts.

## Deploy to Vercel

```bash
npm i -g vercel
vercel
```

Add `ANTHROPIC_API_KEY`, `RESEND_API_KEY`, and `FEEDBACK_TO_EMAIL` in your Vercel project settings → Environment Variables.
