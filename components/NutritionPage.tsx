"use client";

// Nutrition journal: daily goals, a food diary, plate balance, water, and a week view.
import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  CaretLeft,
  CaretRight,
  Drop,
  MagnifyingGlass,
  Minus,
  Plus,
  SlidersHorizontal,
  Sparkle,
  Trash,
  X,
} from "@phosphor-icons/react";
import { useNutritionJournal } from "../hooks/useNutritionJournal";
import { useI18n } from "../lib/i18n-context";
import { LANGUAGE_INDEX, formatNumber, getLanguage, type LanguageCode, type UIKey } from "../lib/i18n";
import { FOODS, STARTER_FOOD_IDS, findFood } from "../lib/foods";
import { requestClaude, type Recipe } from "../lib/recipe-api";
import {
  EMPTY_DAY,
  LIMITS,
  MEAL_IDS,
  PLATE_GROUPS,
  averageLoggedCalories,
  buildEstimatePrompt,
  clamp,
  cmToFeetInches,
  dateKey,
  entriesForMeal,
  entryFromFood,
  entryFromRecipe,
  entryTotals,
  feetInchesToCm,
  kgToLb,
  lbToKg,
  loggingStreak,
  macroTargets,
  makeId,
  parseDateKey,
  parseFoodEstimate,
  plateTargets,
  recentFoodIds,
  round1,
  sanitizeProfile,
  searchFoods,
  shiftDateKey,
  suggestedCalories,
  sumEntries,
  sumPlate,
  weekSummary,
  type Activity,
  type CustomFood,
  type DiaryEntry,
  type EstimatedFood,
  type FoodItem,
  type GoalType,
  type Goals,
  type Macros,
  type MealId,
  type PlateGroup,
  type Profile,
  type ServingUnit,
} from "../lib/nutrition";
import "./NutritionPage.css";
import { Odometer } from "./Motion";

// ─── Labels ──────────────────────────────────────────────────────────────────
export const MEAL_LABEL: Record<MealId, UIKey> = {
  breakfast: "breakfast", lunch: "lunch", dinner: "dinner", snacks: "ntSnacks",
};
const UNIT_LABEL: Record<ServingUnit, UIKey> = {
  g: "ntUnitG", ml: "ntUnitMl", cup: "ntUnitCup", tbsp: "ntUnitTbsp", tsp: "ntUnitTsp",
  piece: "ntUnitPiece", slice: "ntUnitSlice", medium: "ntUnitMedium", large: "ntUnitLarge",
};
const PLATE_META: Record<PlateGroup, { label: UIKey; unit: UIKey }> = {
  vegetables: { label: "ntVegetables", unit: "ntCups" },
  fruits: { label: "ntFruits", unit: "ntCups" },
  grains: { label: "ntGrains", unit: "ntOz" },
  protein: { label: "ntProteinFoods", unit: "ntOz" },
  dairy: { label: "ntDairy", unit: "ntCups" },
};
const ACTIVITY_OPTIONS: Array<[Activity, UIKey]> = [
  ["sedentary", "ntActSedentary"], ["light", "ntActLight"], ["moderate", "ntActModerate"],
  ["active", "ntActActive"], ["very", "ntActVery"],
];
const GOAL_OPTIONS: Array<[GoalType, UIKey]> = [
  ["lose", "ntGoalLose"], ["maintain", "ntGoalMaintain"], ["gain", "ntGoalGain"],
];

type Translate = (key: UIKey, vars?: Record<string, string | number>) => string;

function kcalUnit(lang: LanguageCode) {
  return lang === "id" ? "kkal" : "kcal";
}

function parseNumber(value: string): number {
  const parsed = Number(value.trim().replace(",", "."));
  return value.trim() && Number.isFinite(parsed) ? parsed : Number.NaN;
}

function trimNumber(value: number): string {
  return String(Math.round(value * 100) / 100);
}

function foodName(food: FoodItem, lang: LanguageCode): string {
  return food.names[LANGUAGE_INDEX[lang]] || food.names[0];
}

function foodServingLabel(food: FoodItem, t: Translate): string {
  const unit = t(UNIT_LABEL[food.unit]);
  if (food.unit === "g" || food.unit === "ml") return `${trimNumber(food.amount)} ${unit}`;
  return `${trimNumber(food.amount)} ${unit} (${Math.round(food.grams)} g)`;
}

function entryName(entry: DiaryEntry, lang: LanguageCode): string {
  const food = findFood(entry.foodId);
  return food ? foodName(food, lang) : entry.name;
}

function entryServing(entry: DiaryEntry, lang: LanguageCode, t: Translate): string {
  const food = findFood(entry.foodId);
  if (food && entry.byGrams) return `${formatNumber(lang, Math.round(entry.quantity * food.grams))} g`;
  const base = food ? foodServingLabel(food, t) : entry.serving || t("ntOneServing");
  return entry.quantity === 1 ? base : `${formatNumber(lang, Math.round(entry.quantity * 100) / 100)} × ${base}`;
}

function dayHeading(key: string, todayKey: string, lang: LanguageCode, t: Translate): string {
  if (key === todayKey) return t("ntToday");
  if (key === shiftDateKey(todayKey, -1)) return t("ntYesterday");
  return new Intl.DateTimeFormat(getLanguage(lang).locale, { weekday: "short", month: "short", day: "numeric" })
    .format(parseDateKey(key));
}

// ─── Modal dialog (native <dialog>: focus trap, Escape and inert page for free) ─
function Dialog({ labelledBy, onClose, children }: {
  labelledBy: string; onClose: () => void; children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
      if (dialog.open) dialog.close();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      className="nt-dialog"
      aria-labelledby={labelledBy}
      onCancel={event => { event.preventDefault(); onClose(); }}
      onClick={event => { if (event.target === event.currentTarget) onClose(); }}
    >
      <div className="nt-dialog-body">{children}</div>
    </dialog>
  );
}

function MacroLine({ macros, lang, t }: { macros: Macros; lang: LanguageCode; t: Translate }) {
  return (
    <span className="nt-macro-line">
      {t("protein")} {formatNumber(lang, round1(macros.protein))} g · {t("carbs")} {formatNumber(lang, round1(macros.carbs))} g · {t("fat")} {formatNumber(lang, round1(macros.fat))} g
    </span>
  );
}

// ─── Add food ────────────────────────────────────────────────────────────────
type AddView = "search" | "recipes" | "describe" | "quick";
type Pending =
  | { kind: "food"; food: FoodItem }
  | { kind: "custom"; food: CustomFood }
  | { kind: "recipe"; recipe: Recipe };

function pendingMacros(pending: Pending): Macros {
  if (pending.kind === "recipe") {
    const n = pending.recipe.nutrition;
    return { calories: n?.calories ?? 0, protein: n?.protein ?? 0, carbs: n?.carbs ?? 0, fat: n?.fat ?? 0, fiber: 0 };
  }
  const { calories, protein, carbs, fat, fiber } = pending.food;
  return { calories, protein, carbs, fat, fiber };
}

function AddFoodDialog({ initialMeal, savedRecipes, recentIds, customFoods, onAdd, onSaveCustomFood, onDeleteCustomFood, onClose }: {
  initialMeal: MealId;
  savedRecipes: Recipe[];
  recentIds: string[];
  customFoods: CustomFood[];
  onAdd: (entries: DiaryEntry[], meal: MealId) => void;
  onSaveCustomFood: (food: CustomFood) => void;
  onDeleteCustomFood: (id: string) => void;
  onClose: () => void;
}) {
  const { t, lang, localizeError } = useI18n();
  const titleId = useId();
  const [meal, setMeal] = useState<MealId>(initialMeal);
  const [view, setView] = useState<AddView>("search");
  const [query, setQuery] = useState("");
  const [pending, setPending] = useState<Pending | null>(null);
  const [quantity, setQuantity] = useState("1");
  const [byGrams, setByGrams] = useState(false);

  const [description, setDescription] = useState("");
  const [estimating, setEstimating] = useState(false);
  const [estimateError, setEstimateError] = useState("");
  const [estimates, setEstimates] = useState<EstimatedFood[]>([]);
  const [picked, setPicked] = useState<Set<number>>(new Set());
  const requestRef = useRef(0);

  const [quick, setQuick] = useState({ name: "", serving: "", calories: "", protein: "", carbs: "", fat: "", fiber: "" });
  const [quickSave, setQuickSave] = useState(false);
  const [quickError, setQuickError] = useState("");

  useEffect(() => () => { requestRef.current += 1; }, []);

  const results = useMemo(() => searchFoods(FOODS, query, LANGUAGE_INDEX[lang]), [query, lang]);
  const customMatches = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return needle ? customFoods.filter(food => food.name.toLowerCase().includes(needle)) : customFoods;
  }, [customFoods, query]);
  const suggestions = useMemo(() => {
    const ids = recentIds.length ? recentIds : STARTER_FOOD_IDS;
    return ids.map(id => findFood(id)).filter((food): food is FoodItem => Boolean(food));
  }, [recentIds]);

  const choose = (next: Pending) => {
    const gramBased = next.kind === "food" && next.food.unit === "g";
    setPending(next);
    setByGrams(gramBased);
    setQuantity(gramBased && next.kind === "food" ? trimNumber(next.food.amount) : "1");
  };

  const amount = parseNumber(quantity);
  const factor = pending && Number.isFinite(amount) && amount > 0
    ? (pending.kind === "food" && byGrams ? amount / pending.food.grams : amount)
    : 0;
  const validFactor = factor >= LIMITS.quantity.min && factor <= LIMITS.quantity.max;

  const logPending = () => {
    if (!pending || !validFactor) return;
    let entry: DiaryEntry;
    if (pending.kind === "food") {
      entry = entryFromFood(pending.food, meal, factor, byGrams);
    } else if (pending.kind === "recipe") {
      entry = entryFromRecipe(pending.recipe, meal, factor, t("ntOneServing"));
    } else {
      const { calories, protein, carbs, fat, fiber, name, serving } = pending.food;
      entry = { id: makeId(), meal, name, serving: serving || undefined, quantity: factor, source: "custom", calories, protein, carbs, fat, fiber };
    }
    onAdd([entry], meal);
    onClose();
  };

  const estimate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = description.trim();
    if (text.length < 3 || estimating) return;
    const request = ++requestRef.current;
    setEstimating(true);
    setEstimateError("");
    setEstimates([]);
    try {
      const language = getLanguage(lang);
      const reply = await requestClaude(buildEstimatePrompt(text, `${language.name} (${language.native})`));
      const foods = parseFoodEstimate(reply);
      if (request !== requestRef.current) return;
      setEstimates(foods);
      setPicked(new Set(foods.map((_, index) => index)));
    } catch (error) {
      if (request !== requestRef.current) return;
      const message = error instanceof Error && error.message ? localizeError(error.message) : t("unknownError");
      setEstimateError(t("ntEstimateFailed", { msg: message }));
    } finally {
      if (request === requestRef.current) setEstimating(false);
    }
  };

  const addEstimates = () => {
    const entries = estimates.filter((_, index) => picked.has(index)).map<DiaryEntry>(food => ({
      id: makeId(), meal, name: food.name, serving: food.serving || undefined, quantity: 1, source: "ai",
      calories: food.calories, protein: food.protein, carbs: food.carbs, fat: food.fat, fiber: food.fiber,
      plate: food.plate,
    }));
    if (!entries.length) return;
    onAdd(entries, meal);
    onClose();
  };

  const submitQuick = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = quick.name.trim();
    const calories = parseNumber(quick.calories);
    if (!name || !Number.isFinite(calories) || calories < 0) {
      setQuickError(t("ntNameRequired"));
      return;
    }
    const optional = (value: string) => {
      const parsed = parseNumber(value);
      return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
    };
    const macros: Macros = {
      calories: clamp(calories, 0, 20000),
      protein: optional(quick.protein), carbs: optional(quick.carbs), fat: optional(quick.fat), fiber: optional(quick.fiber),
    };
    const serving = quick.serving.trim();
    if (quickSave) onSaveCustomFood({ id: makeId(), name, serving, ...macros });
    onAdd([{ id: makeId(), meal, name, serving: serving || undefined, quantity: 1, source: quickSave ? "custom" : "quick", ...macros }], meal);
    onClose();
  };

  const views: Array<[AddView, UIKey]> = [
    ["search", "ntSearchTab"], ["recipes", "ntRecipesTab"], ["describe", "ntDescribeTab"], ["quick", "ntQuickTab"],
  ];
  const preview = pending ? pendingMacros(pending) : null;
  const pendingName = !pending ? "" : pending.kind === "food" ? foodName(pending.food, lang) : pending.kind === "recipe" ? pending.recipe.name : pending.food.name;
  const pendingServing = !pending ? "" : pending.kind === "food"
    ? foodServingLabel(pending.food, t)
    : pending.kind === "recipe" ? t("ntOneServing") : pending.food.serving || t("ntOneServing");
  const canUseGrams = pending?.kind === "food" && pending.food.unit !== "ml";

  return (
    <Dialog labelledBy={titleId} onClose={onClose}>
      <div className="nt-dialog-head">
        <h2 id={titleId} className="nt-dialog-title">{t("ntAddToMeal", { meal: t(MEAL_LABEL[meal]) })}</h2>
        <button type="button" className="nt-icon-btn" aria-label={t("ntCloseDialog")} onClick={onClose}>
          <X size={18} weight="bold" aria-hidden="true" />
        </button>
      </div>
      <div className="nt-chip-row" role="group" aria-label={t("meal")}>
        {MEAL_IDS.map(id => (
          <button type="button" key={id} className={`nt-chip${meal === id ? " active" : ""}`} aria-pressed={meal === id} onClick={() => setMeal(id)}>
            {t(MEAL_LABEL[id])}
          </button>
        ))}
      </div>

      {pending && preview ? (
        <div className="nt-detail">
          <button type="button" className="nt-link-btn" onClick={() => setPending(null)}>
            <ArrowLeft size={16} weight="bold" aria-hidden="true" /> {t("ntBack")}
          </button>
          <h3 className="nt-detail-name">{pendingName}</h3>
          <p className="nt-muted">{pendingServing}{pending.kind !== "food" || !byGrams ? ` · ${formatNumber(lang, Math.round(preview.calories))} ${kcalUnit(lang)}` : ""}</p>
          <div className="nt-field-row">
            <label className="nt-field">
              <span>{t("ntQuantity")}</span>
              <input
                className="nt-input" inputMode="decimal" value={quantity} autoFocus
                onChange={event => setQuantity(event.target.value)}
                onKeyDown={event => { if (event.key === "Enter") { event.preventDefault(); logPending(); } }}
                aria-invalid={!validFactor}
              />
            </label>
            <label className="nt-field">
              <span>{t("ntUnit")}</span>
              <select
                className="nt-input"
                value={byGrams ? "g" : "serving"}
                disabled={!canUseGrams || (pending.kind === "food" && pending.food.unit === "g")}
                onChange={event => {
                  const toGrams = event.target.value === "g";
                  if (pending.kind === "food" && toGrams !== byGrams) {
                    setQuantity(toGrams ? trimNumber((Number.isFinite(amount) ? amount : 1) * pending.food.grams) : trimNumber((Number.isFinite(amount) ? amount : pending.food.grams) / pending.food.grams));
                  }
                  setByGrams(toGrams);
                }}
              >
                {!(pending.kind === "food" && pending.food.unit === "g") && <option value="serving">{t("ntServingsUnit")}</option>}
                {canUseGrams && <option value="g">{t("ntGrams")}</option>}
              </select>
            </label>
          </div>
          <div className="nt-preview" aria-live="polite">
            <strong>{formatNumber(lang, Math.round(preview.calories * factor))} {kcalUnit(lang)}</strong>
            <MacroLine lang={lang} t={t} macros={{ calories: 0, fiber: 0, protein: preview.protein * factor, carbs: preview.carbs * factor, fat: preview.fat * factor }} />
          </div>
          <button type="button" className="nt-primary" disabled={!validFactor} onClick={logPending}>{t("ntLogFood")}</button>
        </div>
      ) : (
        <>
          <div className="nt-chip-row nt-views" role="group" aria-label={t("ntWaysToAdd")}>
            {views.map(([id, label]) => (
              <button type="button" key={id} className={`nt-chip${view === id ? " active" : ""}`} aria-pressed={view === id} onClick={() => setView(id)}>
                {id === "describe" && <Sparkle size={14} weight="fill" aria-hidden="true" />} {t(label)}
              </button>
            ))}
          </div>

          {view === "search" && (
            <div className="nt-view">
              <label className="nt-search">
                <MagnifyingGlass size={18} weight="bold" aria-hidden="true" />
                <span className="sr-only">{t("ntSearchLabel")}</span>
                <input
                  className="nt-search-input" type="search" value={query} autoFocus autoComplete="off" maxLength={60}
                  placeholder={t("ntSearchPlaceholder")} onChange={event => setQuery(event.target.value)}
                />
              </label>
              {!query.trim() && <p className="nt-list-label">{recentIds.length ? t("ntRecent") : t("ntCommon")}</p>}
              <ul className="nt-result-list" aria-live="polite">
                {customMatches.map(food => (
                  <li key={food.id} className="nt-result-item">
                    <button type="button" className="nt-result" onClick={() => choose({ kind: "custom", food })}>
                      <span className="nt-result-main">
                        <span className="nt-result-name">{food.name} <span className="nt-tag">{t("ntMyFood")}</span></span>
                        <span className="nt-muted">{food.serving || t("ntOneServing")}</span>
                      </span>
                      <span className="nt-result-kcal">{formatNumber(lang, Math.round(food.calories))} {kcalUnit(lang)}</span>
                    </button>
                    <button type="button" className="nt-icon-btn subtle" aria-label={t("ntDeleteMyFood", { name: food.name })} onClick={() => onDeleteCustomFood(food.id)}>
                      <Trash size={17} aria-hidden="true" />
                    </button>
                  </li>
                ))}
                {(query.trim() ? results : suggestions).map(food => (
                  <li key={food.id} className="nt-result-item">
                    <button type="button" className="nt-result" onClick={() => choose({ kind: "food", food })}>
                      <span className="nt-result-main">
                        <span className="nt-result-name">{foodName(food, lang)}</span>
                        <span className="nt-muted">{foodServingLabel(food, t)}</span>
                      </span>
                      <span className="nt-result-kcal">{formatNumber(lang, Math.round(food.calories))} {kcalUnit(lang)}</span>
                    </button>
                  </li>
                ))}
              </ul>
              {query.trim() && !results.length && !customMatches.length && <p className="nt-empty">{t("ntNoResults")}</p>}
            </div>
          )}

          {view === "recipes" && (
            <div className="nt-view">
              {savedRecipes.length === 0 ? <p className="nt-empty">{t("ntNoSavedRecipes")}</p> : (
                <ul className="nt-result-list">
                  {savedRecipes.map((recipe, index) => (
                    <li key={`${recipe.name}-${index}`} className="nt-result-item">
                      <button type="button" className="nt-result" onClick={() => choose({ kind: "recipe", recipe })}>
                        <span className="nt-result-main">
                          <span className="nt-result-name">{recipe.name}</span>
                          <span className="nt-muted">{t("ntPerServing")}</span>
                        </span>
                        <span className="nt-result-kcal">{formatNumber(lang, Math.round(recipe.nutrition?.calories ?? 0))} {kcalUnit(lang)}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {view === "describe" && (
            <div className="nt-view">
              <form className="nt-form" onSubmit={estimate}>
                <label className="nt-field">
                  <span>{t("ntDescribeLabel")}</span>
                  <textarea
                    className="nt-input nt-textarea" rows={3} maxLength={600} value={description} autoFocus
                    placeholder={t("ntDescribePlaceholder")} onChange={event => setDescription(event.target.value)}
                  />
                </label>
                <button type="submit" className="nt-primary" disabled={estimating || description.trim().length < 3}>
                  <Sparkle size={17} weight="fill" aria-hidden="true" />
                  {estimating ? t("ntEstimating") : t("ntEstimate")}
                </button>
              </form>
              {estimateError && <p className="nt-error" role="alert">{estimateError}</p>}
              {estimates.length > 0 && (
                <div aria-live="polite">
                  <p className="nt-muted nt-note">{t("ntEstimateNote")}</p>
                  <ul className="nt-result-list">
                    {estimates.map((food, index) => (
                      <li key={index} className="nt-result-item">
                        <label className="nt-result nt-check">
                          <input
                            type="checkbox" checked={picked.has(index)}
                            onChange={() => setPicked(current => {
                              const next = new Set(current);
                              if (next.has(index)) next.delete(index); else next.add(index);
                              return next;
                            })}
                          />
                          <span className="nt-result-main">
                            <span className="nt-result-name">{food.name}</span>
                            <span className="nt-muted">{food.serving ? `${food.serving} · ` : ""}<MacroLine macros={food} lang={lang} t={t} /></span>
                          </span>
                          <span className="nt-result-kcal">{formatNumber(lang, food.calories)} {kcalUnit(lang)}</span>
                        </label>
                      </li>
                    ))}
                  </ul>
                  <button type="button" className="nt-primary" disabled={picked.size === 0} onClick={addEstimates}>{t("ntAddSelected")}</button>
                </div>
              )}
            </div>
          )}

          {view === "quick" && (
            <form className="nt-view nt-form" onSubmit={submitQuick} noValidate>
              <label className="nt-field">
                <span>{t("ntFoodName")}</span>
                <input className="nt-input" value={quick.name} maxLength={80} autoFocus autoComplete="off" onChange={event => setQuick(current => ({ ...current, name: event.target.value }))} />
              </label>
              <div className="nt-field-row">
                <label className="nt-field">
                  <span>{t("calories")} ({kcalUnit(lang)})</span>
                  <input className="nt-input" inputMode="decimal" value={quick.calories} onChange={event => setQuick(current => ({ ...current, calories: event.target.value }))} />
                </label>
                <label className="nt-field">
                  <span>{t("ntServingOptional")}</span>
                  <input className="nt-input" value={quick.serving} maxLength={60} onChange={event => setQuick(current => ({ ...current, serving: event.target.value }))} />
                </label>
              </div>
              <div className="nt-field-row four">
                {(["protein", "carbs", "fat", "fiber"] as const).map(key => (
                  <label className="nt-field" key={key}>
                    <span>{t(key === "fiber" ? "ntFiber" : key)} (g)</span>
                    <input className="nt-input" inputMode="decimal" value={quick[key]} onChange={event => setQuick(current => ({ ...current, [key]: event.target.value }))} />
                  </label>
                ))}
              </div>
              <label className="nt-checkbox">
                <input type="checkbox" checked={quickSave} onChange={event => setQuickSave(event.target.checked)} />
                <span>{t("ntSaveToMyFoods")}</span>
              </label>
              {quickError && <p className="nt-error" role="alert">{quickError}</p>}
              <button type="submit" className="nt-primary">{t("ntLogFood")}</button>
            </form>
          )}
        </>
      )}
    </Dialog>
  );
}

// ─── Goals ───────────────────────────────────────────────────────────────────
function GoalsDialog({ goals, profile, onSave, onClose }: {
  goals: Goals; profile: Profile;
  onSave: (goals: Goals, profile: Profile) => void;
  onClose: () => void;
}) {
  const { t, lang } = useI18n();
  const titleId = useId();
  const [form, setForm] = useState(() => ({
    calories: String(goals.calories), protein: String(goals.protein), carbs: String(goals.carbs),
    fat: String(goals.fat), fiber: String(goals.fiber), water: String(goals.water),
  }));
  const [draft, setDraft] = useState<Profile>(profile);
  const [error, setError] = useState("");
  const imperial = draft.units === "imperial";
  const { feet, inches } = cmToFeetInches(draft.heightCm);
  const estimate = suggestedCalories(sanitizeProfile(draft));

  const setNumber = (key: "age" | "heightCm" | "weightKg", value: number) => {
    if (Number.isFinite(value)) setDraft(current => ({ ...current, [key]: value }));
  };

  const applyEstimate = () => {
    const targets = macroTargets(estimate);
    setForm(current => ({
      ...current,
      calories: String(targets.calories), protein: String(targets.protein), carbs: String(targets.carbs),
      fat: String(targets.fat), fiber: String(targets.fiber),
    }));
    setError("");
  };

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const calories = parseNumber(form.calories);
    if (!Number.isFinite(calories) || calories < LIMITS.calories.min || calories > LIMITS.calories.max) {
      setError(t("ntGoalsRange", { min: formatNumber(lang, LIMITS.calories.min), max: formatNumber(lang, LIMITS.calories.max) }));
      return;
    }
    const value = (text: string, fallback: number) => {
      const parsed = parseNumber(text);
      return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
    };
    onSave({
      calories,
      protein: value(form.protein, goals.protein), carbs: value(form.carbs, goals.carbs), fat: value(form.fat, goals.fat),
      fiber: value(form.fiber, goals.fiber), water: value(form.water, goals.water),
    }, draft);
    onClose();
  };

  const goalFields: Array<[keyof typeof form, string]> = [
    ["calories", `${t("calories")} (${kcalUnit(lang)})`],
    ["protein", `${t("protein")} (g)`],
    ["carbs", `${t("carbs")} (g)`],
    ["fat", `${t("fat")} (g)`],
    ["fiber", `${t("ntFiber")} (g)`],
    ["water", t("ntWaterGoal")],
  ];

  return (
    <Dialog labelledBy={titleId} onClose={onClose}>
      <div className="nt-dialog-head">
        <h2 id={titleId} className="nt-dialog-title">{t("ntDailyGoals")}</h2>
        <button type="button" className="nt-icon-btn" aria-label={t("ntCloseDialog")} onClick={onClose}>
          <X size={18} weight="bold" aria-hidden="true" />
        </button>
      </div>
      <form className="nt-form" onSubmit={submit} noValidate>
        <div className="nt-field-row three">
          {goalFields.map(([key, label]) => (
            <label className="nt-field" key={key}>
              <span>{label}</span>
              <input className="nt-input" inputMode="decimal" value={form[key]} onChange={event => setForm(current => ({ ...current, [key]: event.target.value }))} />
            </label>
          ))}
        </div>
        {error && <p className="nt-error" role="alert">{error}</p>}

        <details className="nt-calc">
          <summary>{t("ntCalcTitle")}</summary>
          <p className="nt-muted nt-note">{t("ntCalcSub")}</p>
          <div className="nt-field-row">
            <label className="nt-field">
              <span>{t("ntUnits")}</span>
              <select className="nt-input" value={draft.units} onChange={event => setDraft(current => ({ ...current, units: event.target.value === "imperial" ? "imperial" : "metric" }))}>
                <option value="metric">{t("ntMetric")}</option>
                <option value="imperial">{t("ntImperial")}</option>
              </select>
            </label>
            <label className="nt-field">
              <span>{t("ntSex")}</span>
              <select className="nt-input" value={draft.sex} onChange={event => setDraft(current => ({ ...current, sex: event.target.value === "male" ? "male" : "female" }))}>
                <option value="female">{t("ntFemale")}</option>
                <option value="male">{t("ntMale")}</option>
              </select>
            </label>
          </div>
          <div className="nt-field-row three">
            <label className="nt-field">
              <span>{t("ntAge")}</span>
              <input className="nt-input" type="number" min={18} max={100} value={draft.age} onChange={event => setNumber("age", clamp(Math.round(Number(event.target.value)), 0, 100))} />
            </label>
            {imperial ? (
              <>
                <label className="nt-field">
                  <span>{t("ntFeet")}</span>
                  <input className="nt-input" type="number" min={3} max={7} value={feet} onChange={event => setNumber("heightCm", feetInchesToCm(clamp(Number(event.target.value), 0, 8), inches))} />
                </label>
                <label className="nt-field">
                  <span>{t("ntInches")}</span>
                  <input className="nt-input" type="number" min={0} max={11} value={inches} onChange={event => setNumber("heightCm", feetInchesToCm(feet, clamp(Number(event.target.value), 0, 11)))} />
                </label>
                <label className="nt-field">
                  <span>{t("ntWeight")} (lb)</span>
                  <input className="nt-input" type="number" min={77} max={660} value={Math.round(kgToLb(draft.weightKg))} onChange={event => setNumber("weightKg", lbToKg(clamp(Number(event.target.value), 0, 700)))} />
                </label>
              </>
            ) : (
              <>
                <label className="nt-field">
                  <span>{t("ntHeight")} (cm)</span>
                  <input className="nt-input" type="number" min={120} max={230} value={Math.round(draft.heightCm)} onChange={event => setNumber("heightCm", clamp(Number(event.target.value), 0, 250))} />
                </label>
                <label className="nt-field">
                  <span>{t("ntWeight")} (kg)</span>
                  <input className="nt-input" type="number" min={35} max={300} value={Math.round(draft.weightKg)} onChange={event => setNumber("weightKg", clamp(Number(event.target.value), 0, 320))} />
                </label>
              </>
            )}
          </div>
          <div className="nt-field-row">
            <label className="nt-field">
              <span>{t("ntActivity")}</span>
              <select className="nt-input" value={draft.activity} onChange={event => setDraft(current => ({ ...current, activity: ACTIVITY_OPTIONS.find(([id]) => id === event.target.value)?.[0] ?? "light" }))}>
                {ACTIVITY_OPTIONS.map(([id, label]) => <option key={id} value={id}>{t(label)}</option>)}
              </select>
            </label>
            <label className="nt-field">
              <span>{t("ntGoalType")}</span>
              <select className="nt-input" value={draft.goal} onChange={event => setDraft(current => ({ ...current, goal: GOAL_OPTIONS.find(([id]) => id === event.target.value)?.[0] ?? "maintain" }))}>
                {GOAL_OPTIONS.map(([id, label]) => <option key={id} value={id}>{t(label)}</option>)}
              </select>
            </label>
          </div>
          <div className="nt-calc-result">
            <strong aria-live="polite">{t("ntEstimateResult", { n: formatNumber(lang, estimate) })}</strong>
            <button type="button" className="nt-secondary" onClick={applyEstimate}>{t("ntUseEstimate")}</button>
          </div>
        </details>

        <div className="nt-dialog-foot">
          <button type="button" className="nt-secondary" onClick={onClose}>{t("cancel")}</button>
          <button type="submit" className="nt-primary">{t("save")}</button>
        </div>
      </form>
    </Dialog>
  );
}

// ─── Plate chart ─────────────────────────────────────────────────────────────
function wedgePath(index: number, total: number, radius: number): string {
  const start = (index / total) * Math.PI * 2 - Math.PI / 2;
  const end = ((index + 1) / total) * Math.PI * 2 - Math.PI / 2;
  const point = (angle: number) => `${(100 + radius * Math.cos(angle)).toFixed(2)} ${(100 + radius * Math.sin(angle)).toFixed(2)}`;
  return `M100 100 L${point(start)} A${radius} ${radius} 0 0 1 ${point(end)} Z`;
}

function PlateChart({ eaten, targets }: { eaten: Record<PlateGroup, number>; targets: Record<PlateGroup, number> }) {
  const { t, lang } = useI18n();
  return (
    <div className="nt-plate">
      <svg className="nt-plate-svg" viewBox="0 0 200 200" role="img" aria-label={t("ntPlateAlt")}>
        <circle className="nt-plate-rim" cx="100" cy="100" r="96" />
        {PLATE_GROUPS.map((group, index) => {
          const progress = targets[group] > 0 ? clamp(eaten[group] / targets[group], 0, 1) : 0;
          return (
            <g key={group} className={`nt-wedge nt-wedge-${group}`}>
              <path className="nt-wedge-track" d={wedgePath(index, PLATE_GROUPS.length, 84)} />
              {progress > 0 && <path className="nt-wedge-fill" d={wedgePath(index, PLATE_GROUPS.length, Math.max(10, 84 * Math.sqrt(progress)))} />}
            </g>
          );
        })}
        <circle className="nt-plate-center" cx="100" cy="100" r="7" />
      </svg>
      <ul className="nt-plate-legend">
        {PLATE_GROUPS.map(group => {
          const meta = PLATE_META[group];
          const progress = targets[group] > 0 ? clamp(eaten[group] / targets[group], 0, 1) : 0;
          return (
            <li key={group} className={`nt-legend nt-legend-${group}`}>
              <span className="nt-legend-swatch" aria-hidden="true" />
              <span className="nt-legend-main">
                <span className="nt-legend-top">
                  <span>{t(meta.label)}</span>
                  <span className="nt-mono">{t("ntOfGoal", { n: formatNumber(lang, round1(eaten[group])), goal: formatNumber(lang, targets[group]), unit: t(meta.unit) })}</span>
                </span>
                <span className="nt-bar" aria-hidden="true"><span className="nt-bar-fill" style={{ width: `${progress * 100}%` }} /></span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────
export default function NutritionPage({ savedRecipes, onToast, background }: {
  savedRecipes: Recipe[];
  onToast: (message: string, icon?: string) => void;
  background?: React.ReactNode;
}) {
  const { t, lang } = useI18n();
  const journal = useNutritionJournal();
  const { diary, goals, profile, customFoods } = journal;
  const [todayKey] = useState(() => dateKey(new Date()));
  const [dayKey, setDayKey] = useState(todayKey);
  const [addMeal, setAddMeal] = useState<MealId | null>(null);
  const [editingGoals, setEditingGoals] = useState(false);

  const day = diary[dayKey] ?? EMPTY_DAY;
  const totals = useMemo(() => sumEntries(day.entries), [day]);
  const plate = useMemo(() => sumPlate(day.entries), [day]);
  const targets = useMemo(() => plateTargets(goals.calories), [goals.calories]);
  const week = useMemo(() => weekSummary(diary, todayKey), [diary, todayKey]);
  const recentIds = useMemo(() => recentFoodIds(diary), [diary]);
  const streak = useMemo(() => loggingStreak(diary, todayKey), [diary, todayKey]);

  const eaten = Math.round(totals.calories);
  const remaining = goals.calories - eaten;
  const ringProgress = clamp(eaten / goals.calories, 0, 1);
  const ringLength = 2 * Math.PI * 52;
  const unit = kcalUnit(lang);
  const [before, em, after] = t("ntTitle").split("|");
  const weekMax = Math.max(goals.calories, ...week.map(item => item.calories), 1);
  const locale = getLanguage(lang).locale;

  const macroRows: Array<{ key: string; label: string; value: number; goal: number }> = [
    { key: "protein", label: t("protein"), value: totals.protein, goal: goals.protein },
    { key: "carbs", label: t("carbs"), value: totals.carbs, goal: goals.carbs },
    { key: "fat", label: t("fat"), value: totals.fat, goal: goals.fat },
    { key: "fiber", label: t("ntFiber"), value: totals.fiber, goal: goals.fiber },
  ];

  const handleAdd = (entries: DiaryEntry[], meal: MealId) => {
    journal.addEntries(dayKey, entries);
    const mealName = t(MEAL_LABEL[meal]);
    onToast(entries.length === 1
      ? t("ntLogged", { name: entryName(entries[0], lang), meal: mealName })
      : t("ntLoggedN", { n: entries.length, meal: mealName }), "✓");
  };

  return (
    <div className="page ambient-page">
      {background}
      <div className="nt-page page-content-layer">
        <header className="nt-header">
          <div>
            <div className="hero-eyebrow" style={{ justifyContent: "flex-start", marginBottom: "0.5rem" }}>{t("ntEyebrow")}</div>
            <h1 className="discover-title">{before} <em className="nt-title-em">{em}</em>{after ? ` ${after}` : ""}</h1>
            <p className="nt-sub">{t("ntSub")}</p>
          </div>
          <div className="nt-date">
            <button type="button" className="nt-icon-btn" aria-label={t("ntPrevDay")} onClick={() => setDayKey(key => shiftDateKey(key, -1))}>
              <CaretLeft size={18} weight="bold" aria-hidden="true" />
            </button>
            <div className="nt-date-label" aria-live="polite">
              <strong>{dayHeading(dayKey, todayKey, lang, t)}</strong>
              {dayKey !== todayKey && <button type="button" className="nt-link-btn" onClick={() => setDayKey(todayKey)}>{t("ntBackToToday")}</button>}
            </div>
            <button type="button" className="nt-icon-btn" aria-label={t("ntNextDay")} disabled={dayKey >= todayKey} onClick={() => setDayKey(key => shiftDateKey(key, 1))}>
              <CaretRight size={18} weight="bold" aria-hidden="true" />
            </button>
          </div>
        </header>

        <div className="nt-grid">
          <div className="nt-col">
            <section className="nt-card nt-summary" aria-labelledby="nt-summary-title">
              <div className="nt-card-head">
                <h2 id="nt-summary-title" className="nt-card-title">{t("calories")}</h2>
                <button type="button" className="nt-secondary" onClick={() => setEditingGoals(true)}>
                  <SlidersHorizontal size={17} weight="bold" aria-hidden="true" /> {t("ntEditGoals")}
                </button>
              </div>
              <div className="nt-summary-body">
                <div className="nt-ring" role="img" aria-label={t("ntCalorieSummary", { eaten: formatNumber(lang, eaten), goal: formatNumber(lang, goals.calories) })}>
                  <svg viewBox="0 0 120 120" aria-hidden="true">
                    <circle className="nt-ring-track" cx="60" cy="60" r="52" />
                    <circle
                      className={`nt-ring-fill${remaining < 0 ? " over" : ""}`} cx="60" cy="60" r="52"
                      strokeDasharray={`${ringLength * ringProgress} ${ringLength}`} transform="rotate(-90 60 60)"
                    />
                  </svg>
                  <div className="nt-ring-center">
                    <span className="nt-ring-value"><Odometer text={formatNumber(lang, Math.abs(remaining))} /></span>
                    <span className="nt-ring-label">{unit} {remaining < 0 ? t("ntOver") : t("ntRemaining")}</span>
                  </div>
                </div>
                <div className="nt-summary-side">
                  <dl className="nt-stats">
                    <div><dt>{t("ntGoal")}</dt><dd>{formatNumber(lang, goals.calories)}</dd></div>
                    <div><dt>{t("ntEaten")}</dt><dd>{formatNumber(lang, eaten)}</dd></div>
                  </dl>
                  <ul className="nt-macros" aria-label={t("ntMacros")}>
                    {macroRows.map(row => (
                      <li key={row.key} className={`nt-macro nt-macro-${row.key}`}>
                        <span className="nt-legend-top">
                          <span>{row.label}</span>
                          <span className="nt-mono">{t("ntOfGoal", { n: formatNumber(lang, Math.round(row.value)), goal: formatNumber(lang, row.goal), unit: "g" })}</span>
                        </span>
                        <span className="nt-bar" aria-hidden="true"><span className="nt-bar-fill" style={{ width: `${row.goal > 0 ? clamp(row.value / row.goal, 0, 1) * 100 : 0}%` }} /></span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>

            {MEAL_IDS.map(meal => {
              const entries = entriesForMeal(day, meal);
              const mealCalories = Math.round(sumEntries(entries).calories);
              return (
                <section key={meal} className="nt-card nt-meal" aria-labelledby={`nt-meal-${meal}`}>
                  <div className="nt-card-head">
                    <h2 id={`nt-meal-${meal}`} className="nt-card-title">{t(MEAL_LABEL[meal])}</h2>
                    <span className="nt-mono nt-meal-total">{formatNumber(lang, mealCalories)} {unit}</span>
                  </div>
                  {entries.length === 0 ? <p className="nt-empty">{t("ntNoEntries")}</p> : (
                    <ul className="nt-entries">
                      {entries.map(entry => {
                        const name = entryName(entry, lang);
                        const entryMacros = entryTotals(entry);
                        return (
                          <li key={entry.id} className="nt-entry">
                            <div className="nt-entry-main">
                              <span className="nt-entry-name">{name}{entry.source === "ai" && <span className="nt-tag">{t("ntAiEstimate")}</span>}</span>
                              <span className="nt-muted">{entryServing(entry, lang, t)} · <MacroLine macros={entryMacros} lang={lang} t={t} /></span>
                            </div>
                            <span className="nt-mono nt-entry-kcal">{formatNumber(lang, Math.round(entryMacros.calories))}</span>
                            <button
                              type="button" className="nt-icon-btn subtle" aria-label={t("removeNamed", { name })}
                              onClick={() => { journal.removeEntry(dayKey, entry.id); onToast(t("ntEntryRemoved"), "✕"); }}
                            >
                              <X size={16} weight="bold" aria-hidden="true" />
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                  <button type="button" className="nt-add" onClick={() => setAddMeal(meal)} aria-label={t("ntAddToMeal", { meal: t(MEAL_LABEL[meal]) })}>
                    <Plus size={17} weight="bold" aria-hidden="true" /> {t("ntAddFood")}
                  </button>
                </section>
              );
            })}
          </div>

          <div className="nt-col">
            <section className="nt-card" aria-labelledby="nt-plate-title">
              <h2 id="nt-plate-title" className="nt-card-title">{t("ntPlateTitle")}</h2>
              <p className="nt-muted nt-note">{t("ntPlateSub")}</p>
              <PlateChart eaten={plate} targets={targets} />
              <p className="nt-muted nt-footnote">{t("ntPlateNote")}</p>
            </section>

            <section className="nt-card" aria-labelledby="nt-water-title">
              <div className="nt-card-head">
                <h2 id="nt-water-title" className="nt-card-title">{t("ntWater")}</h2>
                <span className="nt-mono" aria-live="polite">{t("ntGlasses", { n: day.water, goal: goals.water })}</span>
              </div>
              <div className="nt-water">
                <button type="button" className="nt-icon-btn" aria-label={t("ntRemoveGlass")} disabled={day.water <= 0} onClick={() => journal.setWater(dayKey, day.water - 1)}>
                  <Minus size={18} weight="bold" aria-hidden="true" />
                </button>
                <div className="nt-drops" aria-hidden="true">
                  {Array.from({ length: Math.max(goals.water, day.water) }, (_, index) => (
                    <Drop key={index} size={22} weight={index < day.water ? "fill" : "regular"} className={index < day.water ? "nt-drop on" : "nt-drop"} />
                  ))}
                </div>
                <button type="button" className="nt-icon-btn accent" aria-label={t("ntAddGlass")} disabled={day.water >= 40} onClick={() => journal.setWater(dayKey, day.water + 1)}>
                  <Plus size={18} weight="bold" aria-hidden="true" />
                </button>
              </div>
            </section>

            <section className="nt-card" aria-labelledby="nt-week-title">
              <h2 id="nt-week-title" className="nt-card-title">{t("ntWeek")}</h2>
              <ol className="nt-week" style={{ ["--nt-goal" as string]: String(goals.calories / weekMax) }}>
                {week.map(item => {
                  const weekday = new Intl.DateTimeFormat(locale, { weekday: "short" }).format(parseDateKey(item.key));
                  return (
                    <li key={item.key} className="nt-week-day">
                      <button
                        type="button" className={`nt-week-bar${item.key === dayKey ? " current" : ""}${item.calories > goals.calories ? " over" : ""}`}
                        aria-label={t("ntDayBar", { day: dayHeading(item.key, todayKey, lang, t), n: formatNumber(lang, item.calories) })}
                        aria-pressed={item.key === dayKey}
                        onClick={() => setDayKey(item.key)}
                      >
                        <span className="nt-week-fill" style={{ height: `${Math.max(item.logged ? 4 : 0, (item.calories / weekMax) * 100)}%` }} />
                      </button>
                      <span className="nt-week-label" aria-hidden="true">{weekday}</span>
                    </li>
                  );
                })}
              </ol>
              <dl className="nt-stats three">
                <div><dt>{t("ntAvg")}</dt><dd>{formatNumber(lang, averageLoggedCalories(week))} <small>{unit}</small></dd></div>
                <div><dt>{t("ntDaysLogged")}</dt><dd>{week.filter(item => item.logged).length}<small>/7</small></dd></div>
                <div><dt>{t("ntStreak")}</dt><dd>{new Intl.NumberFormat(locale, { style: "unit", unit: "day", unitDisplay: "long" }).format(streak)}</dd></div>
              </dl>
            </section>
          </div>
        </div>

        <p className="nt-disclaimer">{t("ntDisclaimer")}</p>
      </div>

      {addMeal && (
        <AddFoodDialog
          initialMeal={addMeal}
          savedRecipes={savedRecipes}
          recentIds={recentIds}
          customFoods={customFoods}
          onAdd={handleAdd}
          onSaveCustomFood={journal.addCustomFood}
          onDeleteCustomFood={journal.removeCustomFood}
          onClose={() => setAddMeal(null)}
        />
      )}
      {editingGoals && (
        <GoalsDialog
          goals={goals}
          profile={profile}
          onSave={(nextGoals, nextProfile) => { journal.saveGoals(nextGoals); journal.saveProfile(nextProfile); onToast(t("ntGoalsSaved"), "✓"); }}
          onClose={() => setEditingGoals(false)}
        />
      )}
    </div>
  );
}
