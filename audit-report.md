# Culinaria audit and test report

Date: 2026-11-15 · Scope: full code review, automated checks, and browser testing of every tab at 390×844 and 1280/1440×900 in light and dark themes. The previous report (2026-08-03) is in git history.

## Result

| Check | Before | After |
| --- | --- | --- |
| `npm run lint` / `npm run typecheck` / `npm run build` | Pass | Pass |
| Unit tests (`npm test`) | None existed | 18 pass |
| Browser flow tests (Playwright, mocked AI) | Not run before | 80 of 80 pass |
| axe-core WCAG 2.2 AA, 6 tabs × 2 themes × 2 widths, plus dialogs | 79 contrast failures on Discover, 1–3 on every other light-theme page | 0 violations |
| `npm audit --omit=dev` (what ships) | 0 | 0 |
| `npm audit` (dev tooling) | 8 moderate | 8 moderate, see Open items |
| Live AI call through `/api/claude` | Pass | Pass (recipe and food estimate) |

The August report scored accessibility 4/4, but the light theme failed colour contrast on every page: cream text on the terracotta accent measured 3.86:1 against the 4.5:1 minimum.

## Problems found and fixed

### Functional
- **Saved recipes could not be opened.** The Saved tab only offered Remove. Cards now have View recipe, which opens the full recipe with cook mode, scaling, PDF, edits (persisted) and AI changes.
- **A generated recipe was lost on leaving the Generate tab.** The generator now stays mounted, so the recipe and filters survive a visit to another tab.
- **Generating gave no visible response on phones.** The progress and result render below the fold; the page now scrolls to them.
- **Discover could show the wrong dish.** Opening one card, closing it, and opening another let the slower first reply overwrite the second. Requests are now tied to the open card. Reopening a dish also reuses the first result instead of paying for another generation.
- **Stale pantry ingredients.** After one "Generate from pantry", every later visit to Generate reset the ingredient list to that old pantry snapshot.
- **Planner targets were hard-coded** (1,800 kcal, 120/200/65 g). They now come from the nutrition goals.
- **Pantry accepted duplicates.** It now refuses them with a message.
- **Corrupted browser storage could crash a tab** (for example a meal-plan day stored as `null`). Saved recipes, pantry, meal plan and journal are validated on read.
- AI improvement errors inside the Discover dialog were hidden behind the recipe; they now show above it.
- Tabs now open at the top of the page instead of keeping the previous scroll position.

### Accessibility and layout
- Light-theme accent, sage and smoke tokens darkened to clear 4.5:1; rating text and placeholders moved to readable tokens.
- The Feedback button covered meal names and the Surprise button on phones. It is icon-only at that width.
- Mobile navigation holds six tabs: they share the row when they fit and scroll sideways when a language runs long.
- Saved-recipe titles are headings; decorative emoji are hidden from screen readers.

### Security and delivery
- Added `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy` and a `frame-ancestors 'none'` policy; removed `X-Powered-By`.
- `/api/claude` rejects requests the browser labels cross-site, and its rate-limit table is now bounded.
- Added an app icon, web manifest, Open Graph/Twitter metadata, a crash screen (`app/error.tsx`) and a 404 page. `/favicon.ico` previously returned 404.

## New: Nutrition tab

A food journal in the style of MyFitnessPal and MyPlate, stored on the device (no account).

- Daily calorie ring and protein, carbs, fat and fiber bars against editable goals.
- Goal calculator (Mifflin-St Jeor, metric or US units) with a 1,200 / 1,500 kcal floor and adults only.
- Four meals per day; day-by-day navigation; 7-day chart with average, days logged and streak.
- Four ways to log: search 106 built-in foods (by servings or grams), your saved recipes, an AI estimate from a plain description, or quick add with "my foods".
- Plate balance: food groups against USDA MyPlate Plan daily amounts for the calorie goal.
- Water tracker.
- "Log to journal" on every recipe.
- All seven languages, including food names and accent-insensitive search.

Food values are rounded USDA reference figures written from memory and checked for internal consistency (calories against macros), not line-by-line against FoodData Central. AI estimates are labelled as estimates.

## Open items

- **Dev-only advisories.** 8 moderate `minimatch` advisories sit under `eslint-config-next`. The offered fix downgrades it to 15.x. Nothing in the shipped bundle is affected.
- **Rate limiting is per server instance.** On Vercel each instance keeps its own counter, so the 60/hour limit is approximate. A shared store (Upstash, Vercel KV) would make it exact.
- **Planner is still a shuffle, not AI,** and its per-day calorie figures are placeholders that do not change when a recipe is added. Pantry "Recipe suggestions" are a fixed list.
- **`recipe-platform.jsx`** (51 KB, root) is an unused early version; `next-dev.*.log` and `tmp/` are also leftovers.
- `RecipePlatform.tsx` is now about 2,400 lines. Nutrition lives in its own files; the other pages are still together.
- Not tested: real phones, Safari and Firefox, screen readers, and sending real feedback email.
