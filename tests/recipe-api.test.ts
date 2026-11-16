import assert from "node:assert/strict";
import { test } from "node:test";
import { parseRecipe } from "../lib/recipe-api.ts";

const valid = {
  name: "Lemon Chicken", cuisine: "Italian", description: "Bright and quick.", time: "30 min", difficulty: "Easy", servings: 2,
  ingredients: [{ amount: "2", name: "chicken breasts" }, { amount: "", name: "lemon" }, { name: "" }],
  steps: ["Sear the chicken.", "", "Finish with lemon."],
  nutrition: { calories: "420 kcal", protein: 38, carbs: 6.4, fat: -3 },
  tips: "Rest before slicing.",
};

test("parseRecipe accepts fenced JSON and cleans values", () => {
  const recipe = parseRecipe("```json\n" + JSON.stringify(valid) + "\n```");
  assert.equal(recipe.name, "Lemon Chicken");
  assert.equal(recipe.ingredients.length, 2);
  assert.equal(recipe.ingredients[1].amount, "as needed");
  assert.deepEqual(recipe.steps, ["Sear the chicken.", "Finish with lemon."]);
  assert.deepEqual(recipe.nutrition, { calories: 420, protein: 38, carbs: 6, fat: 0 });
});

test("parseRecipe finds JSON inside surrounding prose", () => {
  assert.equal(parseRecipe(`Here you go: ${JSON.stringify(valid)} Enjoy!`).servings, 2);
});

test("parseRecipe rejects truncated, empty and off-topic replies", () => {
  assert.throws(() => parseRecipe(JSON.stringify(valid).slice(0, 120)), /incomplete or invalid/);
  assert.throws(() => parseRecipe("I cannot help with that."), /incomplete or invalid/);
  assert.throws(() => parseRecipe(JSON.stringify({ ...valid, steps: [] })), /missing a name, ingredients, or steps/);
  assert.throws(() => parseRecipe('{"error":"Culinaria can only help with recipes and cooking."}'), /only help with recipes/);
});

test("parseRecipe falls back to safe defaults", () => {
  const recipe = parseRecipe(JSON.stringify({ name: "Soup", ingredients: [{ name: "water" }], steps: ["Boil."], servings: 0 }));
  assert.equal(recipe.servings, 1);
  assert.equal(recipe.cuisine, "Custom");
  assert.equal(recipe.difficulty, "Intermediate");
  assert.deepEqual(recipe.nutrition, { calories: 0, protein: 0, carbs: 0, fat: 0 });
});
