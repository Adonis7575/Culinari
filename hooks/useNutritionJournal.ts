"use client";

import { useCallback, useMemo } from "react";
import { usePersistentState } from "./usePersistentState";
import {
  DEFAULT_GOALS,
  DEFAULT_PROFILE,
  EMPTY_CUSTOM_FOODS,
  EMPTY_DIARY,
  LIMITS,
  dateKey,
  pruneDiary,
  sanitizeCustomFoods,
  sanitizeDay,
  sanitizeDiary,
  sanitizeGoals,
  sanitizeProfile,
  type CustomFood,
  type DayLog,
  type Diary,
  type DiaryEntry,
  type Goals,
  type Profile,
} from "../lib/nutrition";

export const NUTRITION_STORAGE_KEYS = {
  diary: "culina.nutrition.diary.v1",
  goals: "culina.nutrition.goals.v1",
  profile: "culina.nutrition.profile.v1",
  customFoods: "culina.nutrition.customFoods.v1",
};

/**
 * The nutrition journal, shared by every component that calls this hook.
 * Everything read from storage is validated, so a hand-edited or corrupted
 * value can never crash a page.
 */
export function useNutritionJournal() {
  const [storedDiary, setStoredDiary] = usePersistentState<Diary>(NUTRITION_STORAGE_KEYS.diary, EMPTY_DIARY);
  const [storedGoals, setStoredGoals] = usePersistentState<Goals>(NUTRITION_STORAGE_KEYS.goals, DEFAULT_GOALS);
  const [storedProfile, setStoredProfile] = usePersistentState<Profile>(NUTRITION_STORAGE_KEYS.profile, DEFAULT_PROFILE);
  const [storedFoods, setStoredFoods] = usePersistentState<CustomFood[]>(NUTRITION_STORAGE_KEYS.customFoods, EMPTY_CUSTOM_FOODS);

  const diary = useMemo(() => sanitizeDiary(storedDiary), [storedDiary]);
  const goals = useMemo(() => sanitizeGoals(storedGoals), [storedGoals]);
  const profile = useMemo(() => sanitizeProfile(storedProfile), [storedProfile]);
  const customFoods = useMemo(() => sanitizeCustomFoods(storedFoods), [storedFoods]);

  const updateDay = useCallback((key: string, update: (day: DayLog) => DayLog) => {
    setStoredDiary(previous => {
      const clean = sanitizeDiary(previous);
      const next = sanitizeDay(update(clean[key] ?? { entries: [], water: 0 }));
      return pruneDiary({ ...clean, [key]: next }, dateKey(new Date()));
    });
  }, [setStoredDiary]);

  const addEntries = useCallback((key: string, entries: DiaryEntry[]) => {
    updateDay(key, day => ({ ...day, entries: [...day.entries, ...entries].slice(-LIMITS.entriesPerDay) }));
  }, [updateDay]);

  const removeEntry = useCallback((key: string, id: string) => {
    updateDay(key, day => ({ ...day, entries: day.entries.filter(entry => entry.id !== id) }));
  }, [updateDay]);

  const setWater = useCallback((key: string, glasses: number) => {
    updateDay(key, day => ({ ...day, water: Math.max(0, Math.min(40, Math.round(glasses))) }));
  }, [updateDay]);

  const saveGoals = useCallback((next: Goals) => setStoredGoals(sanitizeGoals(next)), [setStoredGoals]);
  const saveProfile = useCallback((next: Profile) => setStoredProfile(sanitizeProfile(next)), [setStoredProfile]);

  const addCustomFood = useCallback((food: CustomFood) => {
    setStoredFoods(previous => {
      const clean = sanitizeCustomFoods(previous).filter(item => item.name.toLowerCase() !== food.name.toLowerCase());
      return [food, ...clean].slice(0, LIMITS.customFoods);
    });
  }, [setStoredFoods]);

  const removeCustomFood = useCallback((id: string) => {
    setStoredFoods(previous => sanitizeCustomFoods(previous).filter(item => item.id !== id));
  }, [setStoredFoods]);

  return {
    diary, goals, profile, customFoods,
    addEntries, removeEntry, setWater, saveGoals, saveProfile, addCustomFood, removeCustomFood,
  };
}
