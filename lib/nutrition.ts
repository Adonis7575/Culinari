// Pure nutrition-journal logic: types, goal maths, diary totals, and
// validation of anything read back from storage or returned by the AI.
// No React and no imports, so it can be unit-tested with plain Node.

export type MealId = "breakfast" | "lunch" | "dinner" | "snacks";
export const MEAL_IDS: readonly MealId[] = ["breakfast", "lunch", "dinner", "snacks"];

export type PlateGroup = "fruits" | "vegetables" | "grains" | "protein" | "dairy";
export const PLATE_GROUPS: readonly PlateGroup[] = ["vegetables", "fruits", "grains", "protein", "dairy"];
export type PlateAmounts = Partial<Record<PlateGroup, number>>;

export interface Macros {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
}

export type ServingUnit = "g" | "ml" | "cup" | "tbsp" | "tsp" | "piece" | "slice" | "medium" | "large";

export interface FoodItem extends Macros {
  id: string;
  /** [en, es, fr, pt, de, it, id] */
  names: readonly string[];
  amount: number;
  unit: ServingUnit;
  /** Weight of one serving in grams (ml for drinks). */
  grams: number;
  plate?: PlateAmounts;
}

export type EntrySource = "food" | "custom" | "recipe" | "quick" | "ai";

/** Macro values are for ONE serving; multiply by `quantity` for the logged amount. */
export interface DiaryEntry extends Macros {
  id: string;
  meal: MealId;
  name: string;
  /** Built-in food id, so the name follows the visitor's language. */
  foodId?: string;
  /** Free-text serving for custom, recipe and AI entries. */
  serving?: string;
  quantity: number;
  /** True when the visitor logged a weight rather than a serving count. */
  byGrams?: boolean;
  plate?: PlateAmounts;
  source: EntrySource;
}

export interface DayLog {
  entries: DiaryEntry[];
  water: number;
}

export type Diary = Record<string, DayLog>;

export interface Goals extends Macros {
  water: number;
}

export interface CustomFood extends Macros {
  id: string;
  name: string;
  serving: string;
}

export type Sex = "female" | "male";
export type Activity = "sedentary" | "light" | "moderate" | "active" | "very";
export type GoalType = "lose" | "maintain" | "gain";
export type UnitSystem = "metric" | "imperial";

export interface Profile {
  sex: Sex;
  age: number;
  heightCm: number;
  weightKg: number;
  activity: Activity;
  goal: GoalType;
  units: UnitSystem;
}

export const DEFAULT_GOALS: Goals = { calories: 2000, protein: 100, carbs: 250, fat: 67, fiber: 28, water: 8 };
export const DEFAULT_PROFILE: Profile = {
  sex: "female", age: 30, heightCm: 168, weightKg: 68, activity: "light", goal: "maintain", units: "metric",
};
export const EMPTY_DAY: DayLog = { entries: [], water: 0 };
export const EMPTY_DIARY: Diary = {};
export const EMPTY_CUSTOM_FOODS: CustomFood[] = [];

export const LIMITS = {
  calories: { min: 1200, max: 6000 },
  macro: { min: 0, max: 1000 },
  water: { min: 1, max: 20 },
  quantity: { min: 0.05, max: 50 },
  entriesPerDay: 80,
  diaryDays: 400,
  customFoods: 200,
};

// ─── Small helpers ───────────────────────────────────────────────────────────
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function finite(value: unknown, fallback = 0): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value.replace(",", ".").replace(/[^\d.-]/g, ""));
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
}

function text(value: unknown, max: number): string {
  return typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "";
}

export function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

export function makeId(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

// ─── Dates (local calendar days, stored as YYYY-MM-DD) ───────────────────────
export function dateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function isDateKey(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  return dateKey(parseDateKey(value)) === value;
}

/** Noon avoids daylight-saving edges when stepping whole days. */
export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12);
}

export function shiftDateKey(key: string, days: number): string {
  const date = parseDateKey(key);
  date.setDate(date.getDate() + days);
  return dateKey(date);
}

// ─── Totals ──────────────────────────────────────────────────────────────────
export const ZERO_MACROS: Macros = { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 };

export function entryTotals(entry: DiaryEntry): Macros {
  const q = entry.quantity;
  return {
    calories: entry.calories * q,
    protein: entry.protein * q,
    carbs: entry.carbs * q,
    fat: entry.fat * q,
    fiber: entry.fiber * q,
  };
}

export function sumEntries(entries: readonly DiaryEntry[]): Macros {
  const total = { ...ZERO_MACROS };
  for (const entry of entries) {
    const t = entryTotals(entry);
    total.calories += t.calories;
    total.protein += t.protein;
    total.carbs += t.carbs;
    total.fat += t.fat;
    total.fiber += t.fiber;
  }
  return total;
}

export function sumPlate(entries: readonly DiaryEntry[]): Record<PlateGroup, number> {
  const total: Record<PlateGroup, number> = { fruits: 0, vegetables: 0, grains: 0, protein: 0, dairy: 0 };
  for (const entry of entries) {
    if (!entry.plate) continue;
    for (const group of PLATE_GROUPS) total[group] += (entry.plate[group] ?? 0) * entry.quantity;
  }
  return total;
}

export function entriesForMeal(day: DayLog, meal: MealId): DiaryEntry[] {
  return day.entries.filter(entry => entry.meal === meal);
}

/** Calories from each macro as a share of all macro calories (0–1). */
export function macroShares(macros: Macros): { protein: number; carbs: number; fat: number } {
  const p = macros.protein * 4;
  const c = macros.carbs * 4;
  const f = macros.fat * 9;
  const total = p + c + f;
  if (total <= 0) return { protein: 0, carbs: 0, fat: 0 };
  return { protein: p / total, carbs: c / total, fat: f / total };
}

// ─── Goals ───────────────────────────────────────────────────────────────────
const ACTIVITY_FACTOR: Record<Activity, number> = {
  sedentary: 1.2, light: 1.375, moderate: 1.55, active: 1.725, very: 1.9,
};
const GOAL_ADJUSTMENT: Record<GoalType, number> = { lose: -500, maintain: 0, gain: 300 };
const CALORIE_FLOOR: Record<Sex, number> = { female: 1200, male: 1500 };

/** Mifflin-St Jeor resting energy estimate, kcal/day. */
export function bmr(profile: Pick<Profile, "sex" | "age" | "heightCm" | "weightKg">): number {
  const base = 10 * profile.weightKg + 6.25 * profile.heightCm - 5 * profile.age;
  return base + (profile.sex === "male" ? 5 : -161);
}

export function maintenanceCalories(profile: Profile): number {
  return bmr(profile) * ACTIVITY_FACTOR[profile.activity];
}

/** Daily calorie suggestion, rounded to 10 and never below a conservative floor. */
export function suggestedCalories(profile: Profile): number {
  const raw = maintenanceCalories(profile) + GOAL_ADJUSTMENT[profile.goal];
  const floored = Math.max(raw, CALORIE_FLOOR[profile.sex]);
  return clamp(Math.round(floored / 10) * 10, LIMITS.calories.min, LIMITS.calories.max);
}

/** 50% carbs / 20% protein / 30% fat, fiber at 14 g per 1,000 kcal. */
export function macroTargets(calories: number): Macros {
  return {
    calories,
    carbs: Math.round((calories * 0.5) / 4),
    protein: Math.round((calories * 0.2) / 4),
    fat: Math.round((calories * 0.3) / 9),
    fiber: Math.round((calories / 1000) * 14),
  };
}

// USDA MyPlate Plan daily amounts by calorie level.
// Fruits, vegetables and dairy in cup-equivalents; grains and protein in ounce-equivalents.
const PLATE_LEVELS: Array<[number, number, number, number, number, number]> = [
  // kcal, fruits, vegetables, grains, protein, dairy
  [1000, 1, 1, 3, 2, 2],
  [1200, 1, 1.5, 4, 3, 2.5],
  [1400, 1.5, 1.5, 5, 4, 2.5],
  [1600, 1.5, 2, 5, 5, 3],
  [1800, 1.5, 2.5, 6, 5, 3],
  [2000, 2, 2.5, 6, 5.5, 3],
  [2200, 2, 3, 7, 6, 3],
  [2400, 2, 3, 8, 6.5, 3],
  [2600, 2, 3.5, 9, 6.5, 3],
  [2800, 2.5, 3.5, 10, 7, 3],
  [3000, 2.5, 4, 10, 7, 3],
  [3200, 2.5, 4, 10, 7, 3],
];

export function plateTargets(calories: number): Record<PlateGroup, number> {
  let best = PLATE_LEVELS[0];
  for (const level of PLATE_LEVELS) {
    if (Math.abs(level[0] - calories) < Math.abs(best[0] - calories)) best = level;
  }
  return { fruits: best[1], vegetables: best[2], grains: best[3], protein: best[4], dairy: best[5] };
}

// ─── Unit conversion ─────────────────────────────────────────────────────────
export const kgToLb = (kg: number) => kg * 2.2046226218;
export const lbToKg = (lb: number) => lb / 2.2046226218;
export function cmToFeetInches(cm: number): { feet: number; inches: number } {
  const totalInches = Math.round(cm / 2.54);
  return { feet: Math.floor(totalInches / 12), inches: totalInches % 12 };
}
export const feetInchesToCm = (feet: number, inches: number) => (feet * 12 + inches) * 2.54;

// ─── Validation of stored data ───────────────────────────────────────────────
function sanitizeMacros(value: Record<string, unknown>): Macros {
  return {
    calories: clamp(finite(value.calories), 0, 20000),
    protein: clamp(finite(value.protein), 0, 2000),
    carbs: clamp(finite(value.carbs), 0, 2000),
    fat: clamp(finite(value.fat), 0, 2000),
    fiber: clamp(finite(value.fiber), 0, 500),
  };
}

export function sanitizePlate(value: unknown): PlateAmounts | undefined {
  if (!isRecord(value)) return undefined;
  const plate: PlateAmounts = {};
  for (const group of PLATE_GROUPS) {
    const amount = clamp(finite(value[group]), 0, 20);
    if (amount > 0) plate[group] = round1(amount * 10) / 10;
  }
  return Object.keys(plate).length ? plate : undefined;
}

const SOURCES: readonly EntrySource[] = ["food", "custom", "recipe", "quick", "ai"];

export function sanitizeEntry(value: unknown): DiaryEntry | null {
  if (!isRecord(value)) return null;
  const meal = MEAL_IDS.find(id => id === value.meal);
  const name = text(value.name, 120);
  if (!meal || !name) return null;
  const quantity = finite(value.quantity, 1);
  if (!(quantity > 0)) return null;
  const entry: DiaryEntry = {
    id: text(value.id, 40) || makeId(),
    meal,
    name,
    quantity: clamp(quantity, LIMITS.quantity.min, LIMITS.quantity.max),
    source: SOURCES.find(source => source === value.source) ?? "custom",
    ...sanitizeMacros(value),
  };
  const foodId = text(value.foodId, 40);
  if (foodId) entry.foodId = foodId;
  const serving = text(value.serving, 80);
  if (serving) entry.serving = serving;
  if (value.byGrams === true) entry.byGrams = true;
  const plate = sanitizePlate(value.plate);
  if (plate) entry.plate = plate;
  return entry;
}

export function sanitizeDay(value: unknown): DayLog {
  if (!isRecord(value)) return { entries: [], water: 0 };
  const entries = Array.isArray(value.entries)
    ? value.entries.map(sanitizeEntry).filter((entry): entry is DiaryEntry => entry !== null).slice(0, LIMITS.entriesPerDay)
    : [];
  return { entries, water: Math.round(clamp(finite(value.water), 0, 40)) };
}

export function sanitizeDiary(value: unknown): Diary {
  if (!isRecord(value)) return {};
  const diary: Diary = {};
  for (const [key, day] of Object.entries(value)) {
    if (!isDateKey(key)) continue;
    const clean = sanitizeDay(day);
    if (clean.entries.length || clean.water) diary[key] = clean;
  }
  return diary;
}

/** Drops days older than the retention window so storage cannot grow forever. */
export function pruneDiary(diary: Diary, todayKey: string, keepDays = LIMITS.diaryDays): Diary {
  const cutoff = shiftDateKey(todayKey, -keepDays);
  const kept: Diary = {};
  for (const [key, day] of Object.entries(diary)) {
    if (key >= cutoff && (day.entries.length || day.water)) kept[key] = day;
  }
  return kept;
}

export function sanitizeGoals(value: unknown): Goals {
  if (!isRecord(value)) return { ...DEFAULT_GOALS };
  const number = (key: keyof Goals, min: number, max: number) =>
    Math.round(clamp(finite(value[key], DEFAULT_GOALS[key]), min, max));
  return {
    calories: number("calories", LIMITS.calories.min, LIMITS.calories.max),
    protein: number("protein", LIMITS.macro.min, LIMITS.macro.max),
    carbs: number("carbs", LIMITS.macro.min, LIMITS.macro.max),
    fat: number("fat", LIMITS.macro.min, LIMITS.macro.max),
    fiber: number("fiber", LIMITS.macro.min, 200),
    water: number("water", LIMITS.water.min, LIMITS.water.max),
  };
}

export function sanitizeProfile(value: unknown): Profile {
  if (!isRecord(value)) return { ...DEFAULT_PROFILE };
  const pick = <T extends string>(options: readonly T[], candidate: unknown, fallback: T): T =>
    options.find(option => option === candidate) ?? fallback;
  return {
    sex: pick(["female", "male"] as const, value.sex, DEFAULT_PROFILE.sex),
    age: Math.round(clamp(finite(value.age, DEFAULT_PROFILE.age), 18, 100)),
    heightCm: round1(clamp(finite(value.heightCm, DEFAULT_PROFILE.heightCm), 120, 230)),
    weightKg: round1(clamp(finite(value.weightKg, DEFAULT_PROFILE.weightKg), 35, 300)),
    activity: pick(["sedentary", "light", "moderate", "active", "very"] as const, value.activity, DEFAULT_PROFILE.activity),
    goal: pick(["lose", "maintain", "gain"] as const, value.goal, DEFAULT_PROFILE.goal),
    units: pick(["metric", "imperial"] as const, value.units, DEFAULT_PROFILE.units),
  };
}

export function sanitizeCustomFoods(value: unknown): CustomFood[] {
  if (!Array.isArray(value)) return [];
  const foods: CustomFood[] = [];
  for (const item of value) {
    if (!isRecord(item)) continue;
    const name = text(item.name, 80);
    if (!name) continue;
    foods.push({ id: text(item.id, 40) || makeId(), name, serving: text(item.serving, 60), ...sanitizeMacros(item) });
    if (foods.length >= LIMITS.customFoods) break;
  }
  return foods;
}

// ─── Building entries ────────────────────────────────────────────────────────
export function entryFromFood(food: FoodItem, meal: MealId, quantity: number, byGrams = false): DiaryEntry {
  const entry: DiaryEntry = {
    id: makeId(),
    meal,
    name: food.names[0],
    foodId: food.id,
    quantity: clamp(quantity, LIMITS.quantity.min, LIMITS.quantity.max),
    source: "food",
    calories: food.calories,
    protein: food.protein,
    carbs: food.carbs,
    fat: food.fat,
    fiber: food.fiber,
  };
  if (byGrams) entry.byGrams = true;
  if (food.plate) entry.plate = { ...food.plate };
  return entry;
}

export interface RecipeLike {
  name: string;
  nutrition?: { calories?: number; protein?: number; carbs?: number; fat?: number };
}

export function entryFromRecipe(recipe: RecipeLike, meal: MealId, servings: number, servingLabel: string): DiaryEntry {
  const nutrition = recipe.nutrition ?? {};
  return {
    id: makeId(),
    meal,
    name: text(recipe.name, 120) || "Recipe",
    serving: servingLabel,
    quantity: clamp(servings, LIMITS.quantity.min, LIMITS.quantity.max),
    source: "recipe",
    calories: clamp(finite(nutrition.calories), 0, 20000),
    protein: clamp(finite(nutrition.protein), 0, 2000),
    carbs: clamp(finite(nutrition.carbs), 0, 2000),
    fat: clamp(finite(nutrition.fat), 0, 2000),
    fiber: 0,
  };
}

// ─── Search ──────────────────────────────────────────────────────────────────
export function normalizeSearch(value: string): string {
  return value.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
}

/** Matches the visitor's language and English; names that start with the query rank first. */
export function searchFoods(foods: readonly FoodItem[], query: string, languageIndex: number, limit = 30): FoodItem[] {
  const needle = normalizeSearch(query);
  if (!needle) return [];
  const scored: Array<{ food: FoodItem; score: number }> = [];
  for (const food of foods) {
    const candidates = [food.names[languageIndex] ?? food.names[0], food.names[0]].map(normalizeSearch);
    let score = -1;
    for (const candidate of candidates) {
      if (candidate === needle) score = Math.max(score, 3);
      else if (candidate.startsWith(needle)) score = Math.max(score, 2);
      else if (candidate.split(" ").some(word => word.startsWith(needle))) score = Math.max(score, 1);
      else if (candidate.includes(needle)) score = Math.max(score, 0);
    }
    if (score >= 0) scored.push({ food, score });
  }
  return scored.sort((a, b) => b.score - a.score).slice(0, limit).map(item => item.food);
}

// ─── History ─────────────────────────────────────────────────────────────────
export interface DaySummary { key: string; calories: number; logged: boolean; }

export function weekSummary(diary: Diary, endKey: string, days = 7): DaySummary[] {
  const summary: DaySummary[] = [];
  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const key = shiftDateKey(endKey, -offset);
    const entries = diary[key]?.entries ?? [];
    summary.push({ key, calories: Math.round(sumEntries(entries).calories), logged: entries.length > 0 });
  }
  return summary;
}

export function averageLoggedCalories(summary: readonly DaySummary[]): number {
  const logged = summary.filter(day => day.logged);
  if (!logged.length) return 0;
  return Math.round(logged.reduce((sum, day) => sum + day.calories, 0) / logged.length);
}

/** Consecutive logged days ending today (or yesterday, if today is still empty). */
export function loggingStreak(diary: Diary, todayKey: string): number {
  let key = diary[todayKey]?.entries.length ? todayKey : shiftDateKey(todayKey, -1);
  let streak = 0;
  while (diary[key]?.entries.length && streak < 1000) {
    streak += 1;
    key = shiftDateKey(key, -1);
  }
  return streak;
}

/** Most recently logged distinct built-in food ids, newest first. */
export function recentFoodIds(diary: Diary, limit = 8): string[] {
  const ids: string[] = [];
  const keys = Object.keys(diary).sort().reverse();
  for (const key of keys) {
    const entries = diary[key].entries;
    for (let index = entries.length - 1; index >= 0; index -= 1) {
      const id = entries[index].foodId;
      if (id && !ids.includes(id)) ids.push(id);
      if (ids.length >= limit) return ids;
    }
  }
  return ids;
}

// ─── AI estimates ────────────────────────────────────────────────────────────
export interface EstimatedFood extends Macros {
  name: string;
  serving: string;
  plate?: PlateAmounts;
}

export function buildEstimatePrompt(description: string, languageName: string): string {
  return `Estimate the nutrition of this meal or food description so it can be logged in a food diary.

Description: ${JSON.stringify(description.slice(0, 600))}

Split it into its separate foods (at most 8). Use typical portion sizes when the amount is not stated. Give realistic values for the stated portion: calories in kcal; protein, carbs, fat and fiber in grams. "plate" holds USDA MyPlate food-group equivalents for that portion: fruits, vegetables and dairy in cup-equivalents, grains and protein in ounce-equivalents (use 0 when a group does not apply).

Respond ONLY with valid JSON, no markdown:
{"items":[{"name":"...","serving":"...","calories":0,"protein":0,"carbs":0,"fat":0,"fiber":0,"plate":{"fruits":0,"vegetables":0,"grains":0,"protein":0,"dairy":0}}]}

Write "name" and "serving" in ${languageName}. Keep the JSON keys in English.`;
}

export function parseFoodEstimate(raw: string): EstimatedFood[] {
  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/i)?.[1];
  const candidate = fenced || raw;
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start === -1 || end <= start) throw new Error("The AI response was incomplete or invalid. Please try again.");

  let parsed: unknown;
  try {
    parsed = JSON.parse(candidate.slice(start, end + 1));
  } catch {
    throw new Error("The AI response was incomplete or invalid. Please try again.");
  }
  if (!isRecord(parsed)) throw new Error("The AI response was incomplete or invalid. Please try again.");
  if (typeof parsed.error === "string" && !Array.isArray(parsed.items)) throw new Error(parsed.error);

  const items = Array.isArray(parsed.items) ? parsed.items : [];
  const foods: EstimatedFood[] = [];
  for (const item of items) {
    if (!isRecord(item)) continue;
    const name = text(item.name, 120);
    if (!name) continue;
    const macros = sanitizeMacros(item);
    const food: EstimatedFood = {
      name,
      serving: text(item.serving, 80),
      calories: Math.round(macros.calories),
      protein: round1(macros.protein),
      carbs: round1(macros.carbs),
      fat: round1(macros.fat),
      fiber: round1(macros.fiber),
    };
    const plate = sanitizePlate(item.plate);
    if (plate) food.plate = plate;
    foods.push(food);
    if (foods.length >= 8) break;
  }
  if (!foods.length) throw new Error("The AI response was incomplete or invalid. Please try again.");
  return foods;
}
