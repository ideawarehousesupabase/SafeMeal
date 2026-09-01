/**
 * meal-engine.ts
 * ──────────────
 * Deterministic rule-based processing engine.
 * Input:  UserProfile + ItineraryLeg[]
 * Output: AnalysisResult (matched meals, schedule, safety score, stats)
 *
 * Same input → always same output. No randomness. No external AI API.
 * Replace this single function with a real AI call in the future.
 */

import type { UserProfile, ItineraryLeg, AnalysisResult, MatchedMeal, ScheduledMeal } from "./firebase-service";

/* ──────────────────────────────────────────────────────────────
   Master Meal Catalog
   (Static reference data — never shown directly to users as-is;
    match scores are calculated fresh from the user's profile)
   ────────────────────────────────────────────────────────────── */

export const MEAL_CATALOG = [
  {
    id: 1,
    name: "Transatlantic Salmon",
    brand: "Nordic Galley Co.",
    desc: "Omega-3 rich for jet-lag recovery",
    price: "$24",
    priceNum: 24,
    tags: ["Gluten-Free", "Dairy-Free"],
    allergens: [],
    cal: 540,
    protein: 38,
    dietaryTypes: ["Pescatarian"],
    suggestedLegTypes: ["flight"],
    kitchenVerified: true,
  },
  {
    id: 2,
    name: "Altitude Zen Bowl",
    brand: "Verdant Kitchens",
    desc: "Vegan, designed for digestive ease",
    price: "$19",
    priceNum: 19,
    tags: ["Vegan", "Nut-Free"],
    allergens: [],
    cal: 460,
    protein: 22,
    dietaryTypes: ["Vegan", "Vegetarian"],
    suggestedLegTypes: ["hotel"],
    kitchenVerified: true,
  },
  {
    id: 3,
    name: "Overnight Cabin Box",
    brand: "Halal Skyline",
    desc: "Slow-release energy for red-eyes",
    price: "$16",
    priceNum: 16,
    tags: ["Halal", "High-Protein"],
    allergens: ["Gluten"],
    cal: 510,
    protein: 30,
    dietaryTypes: ["Halal"],
    suggestedLegTypes: ["train", "flight"],
    kitchenVerified: true,
  },
  {
    id: 4,
    name: "Hydration Plus Bowl",
    brand: "PureGrain Lab",
    desc: "Electrolyte-balanced grain salad",
    price: "$18",
    priceNum: 18,
    tags: ["Vegan", "Gluten-Free"],
    allergens: [],
    cal: 420,
    protein: 18,
    dietaryTypes: ["Vegan", "Vegetarian", "Pescatarian"],
    suggestedLegTypes: ["flight", "train"],
    kitchenVerified: true,
  },
  {
    id: 5,
    name: "Mediterranean Mezze",
    brand: "Levant & Co.",
    desc: "Light, fragrant and Kosher-certified",
    price: "$22",
    priceNum: 22,
    tags: ["Kosher", "Dairy-Free"],
    allergens: ["Sesame"],
    cal: 480,
    protein: 24,
    dietaryTypes: ["Kosher"],
    suggestedLegTypes: ["hotel", "flight"],
    kitchenVerified: false,
  },
  {
    id: 6,
    name: "Long-Haul Protein Box",
    brand: "Atlas Provisions",
    desc: "Designed for 8h+ flights",
    price: "$26",
    priceNum: 26,
    tags: ["High-Protein", "Halal"],
    allergens: ["Dairy", "Eggs", "Tree Nuts"],
    cal: 620,
    protein: 44,
    dietaryTypes: ["Halal"],
    suggestedLegTypes: ["flight"],
    kitchenVerified: true,
  },
  {
    id: 7,
    name: "Plant Power Wrap",
    brand: "Green Mile Kitchen",
    desc: "100% plant-based, whole grain wrap",
    price: "$15",
    priceNum: 15,
    tags: ["Vegan", "Nut-Free", "Gluten-Free"],
    allergens: [],
    cal: 380,
    protein: 14,
    dietaryTypes: ["Vegan", "Vegetarian"],
    suggestedLegTypes: ["train", "hotel"],
    kitchenVerified: true,
  },
  {
    id: 8,
    name: "Kosher Breakfast Box",
    brand: "Crown Catering",
    desc: "Certified Kosher morning staples",
    price: "$21",
    priceNum: 21,
    tags: ["Kosher", "Vegetarian"],
    allergens: ["Gluten", "Dairy", "Eggs"],
    cal: 490,
    protein: 20,
    dietaryTypes: ["Kosher", "Vegetarian"],
    suggestedLegTypes: ["hotel", "train"],
    kitchenVerified: true,
  },
  {
    id: 9,
    name: "Immune Boost Salad",
    brand: "Verdant Kitchens",
    desc: "Anti-inflammatory superfoods",
    price: "$20",
    priceNum: 20,
    tags: ["Vegan", "Gluten-Free", "Nut-Free"],
    allergens: [],
    cal: 350,
    protein: 12,
    dietaryTypes: ["Vegan", "Vegetarian", "Pescatarian"],
    suggestedLegTypes: ["hotel", "flight"],
    kitchenVerified: true,
  },
  {
    id: 10,
    name: "Omega Recovery Pack",
    brand: "Nordic Galley Co.",
    desc: "High EPA/DHA for long-haul recovery",
    price: "$28",
    priceNum: 28,
    tags: ["Gluten-Free", "Dairy-Free"],
    allergens: ["Fish"],
    cal: 560,
    protein: 42,
    dietaryTypes: ["Pescatarian"],
    suggestedLegTypes: ["flight"],
    kitchenVerified: true,
  },
];

/* ──────────────────────────────────────────────────────────────
   Allergen normalization map
   ────────────────────────────────────────────────────────────── */

const ALLERGEN_ALIASES: Record<string, string[]> = {
  "Peanuts": ["Peanuts", "Peanut"],
  "Tree Nuts": ["Tree Nuts", "Nuts", "Almonds", "Walnuts", "Cashews"],
  "Dairy": ["Dairy", "Milk", "Cheese", "Lactose"],
  "Gluten": ["Gluten", "Wheat", "Wheat/Gluten"],
  "Soy": ["Soy", "Soya"],
  "Shellfish": ["Shellfish", "Shrimp", "Crab", "Lobster"],
  "Fish": ["Fish", "Salmon", "Tuna", "Cod"],
  "Eggs": ["Eggs", "Egg"],
  "Sesame": ["Sesame", "Tahini"],
};

function normalizeAllergen(allergen: string): string {
  for (const [canonical, aliases] of Object.entries(ALLERGEN_ALIASES)) {
    if (aliases.some((a) => a.toLowerCase() === allergen.toLowerCase())) {
      return canonical;
    }
  }
  return allergen;
}

/* ──────────────────────────────────────────────────────────────
   Match Score Algorithm (deterministic)
   ────────────────────────────────────────────────────────────── */

function computeMatchScore(
  meal: typeof MEAL_CATALOG[0],
  profile: UserProfile
): { score: number; safe: boolean } {
  const userAllergens = profile.allergies.map(normalizeAllergen);
  const mealAllergens = meal.allergens.map(normalizeAllergen);
  const severity = profile.allergySeverity;

  // Check for allergen collision
  const hasCollision = mealAllergens.some((a) => userAllergens.includes(a));

  if (hasCollision) {
    if (severity === "Anaphylactic" || severity === "Severe") {
      return { score: 0, safe: false };
    }
    if (severity === "Moderate") {
      return { score: 15, safe: false };
    }
    // Mild
    return { score: 40, safe: false };
  }

  // Start at 100 and apply modifiers
  let score = 100;

  // Dietary preference match
  const pref = profile.dietaryPreference;
  if (pref && pref !== "None") {
    const dietMatches = meal.dietaryTypes.includes(pref);
    if (!dietMatches) {
      score -= 18;
    } else {
      score = Math.min(100, score + 2); // small bonus
    }
  }

  // Halal / Kosher strict match
  if (pref === "Halal" && !meal.tags.includes("Halal")) score -= 30;
  if (pref === "Kosher" && !meal.tags.includes("Kosher")) score -= 30;

  // Kitchen verified bonus
  if (meal.kitchenVerified) score = Math.min(100, score + 2);

  // Deterministic tiebreaker based on meal ID (keeps ordering stable)
  score -= (meal.id % 3);

  return { score: Math.max(0, Math.min(100, score)), safe: true };
}

/* ──────────────────────────────────────────────────────────────
   Schedule Generator
   ────────────────────────────────────────────────────────────── */

function generateSchedule(
  legs: ItineraryLeg[],
  matchedMeals: MatchedMeal[],
  profile: UserProfile
): ScheduledMeal[] {
  if (legs.length === 0) return [];

  const safeMetals = matchedMeals.filter((m) => m.allergenSafe && m.match >= 60);
  if (safeMetals.length === 0) return [];

  const schedule: ScheduledMeal[] = [];
  let mealIndex = 0;

  for (const leg of legs) {
    // Pick a meal for this leg — round-robin through safe meals
    const meal = safeMetals[mealIndex % safeMetals.length];
    mealIndex++;

    // Determine venue label
    let place = "";
    if (leg.type === "flight") {
      place = `${leg.from} · Departure Gate`;
    } else if (leg.type === "hotel") {
      place = `${leg.title} · Front Desk`;
    } else {
      place = `${leg.from} · Platform`;
    }

    // Derive tag from profile
    const preferenceTag = profile.dietaryPreference !== "None"
      ? profile.dietaryPreference
      : meal.tags[0] ?? "Allergen-Safe";

    // Status: first leg is in-transit, rest are scheduled
    const status: ScheduledMeal["status"] =
      schedule.length === 0 ? "in-transit" : "scheduled";

    schedule.push({
      time: leg.departTime,
      title: meal.name,
      place,
      venue: leg.from.split(" ")[0] ?? leg.from,
      legType: leg.type,
      status,
      tag: preferenceTag,
      price: meal.priceNum ?? parseInt(meal.price.replace("$", "")),
    });
  }

  return schedule;
}

/* ──────────────────────────────────────────────────────────────
   Weekly Stats Generator
   (deterministic: seeded by uid hash so consistent per user)
   ────────────────────────────────────────────────────────────── */

function generateWeeklyStats(
  uid: string,
  totalOrders: number
): Array<{ d: string; v: number }> {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  // Hash uid to a seed number for stable output
  const seed = uid.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);

  return days.map((d, i) => {
    // Deterministic value based on seed + day index + totalOrders
    const raw = ((seed * (i + 1) * 7) % 5) + (totalOrders > 0 ? 1 : 0);
    return { d, v: raw };
  });
}

/* ──────────────────────────────────────────────────────────────
   Main Processing Function
   ────────────────────────────────────────────────────────────── */

export function processUserData(
  uid: string,
  profile: UserProfile,
  legs: ItineraryLeg[],
  existingOrderCount: number = 0
): AnalysisResult {
  // 1. Compute match scores for every meal in the catalog
  const matchedMeals: MatchedMeal[] = MEAL_CATALOG.map((meal) => {
    const { score, safe } = computeMatchScore(meal, profile);
    return {
      id: meal.id,
      name: meal.name,
      brand: meal.brand,
      desc: meal.desc,
      price: meal.price,
      tags: meal.tags,
      cal: meal.cal,
      protein: meal.protein,
      match: score,
      kitchenVerified: meal.kitchenVerified,
      suggestedTime: legs[0]
        ? `${legs[0].title} · ${legs[0].type === "flight" ? "In-Flight" : legs[0].type === "hotel" ? "Check-in" : "On Board"}`
        : "Your Next Trip",
      allergenSafe: safe,
    };
  }).sort((a, b) => b.match - a.match);

  // 2. Safety score = average match of top-5 safe meals
  const topSafe = matchedMeals.filter((m) => m.allergenSafe).slice(0, 5);
  const safetyScore = topSafe.length > 0
    ? Math.round(topSafe.reduce((a, m) => a + m.match, 0) / topSafe.length)
    : 0;

  // 3. Generate scheduled meals from legs
  const scheduledMeals = generateSchedule(legs, matchedMeals, profile);

  // 4. Allergen scan count: 12 per leg + 6 per order (deterministic)
  const allergenScanCount = legs.length * 12 + existingOrderCount * 6;

  // 5. Weekly stats
  const weeklyStats = generateWeeklyStats(uid, existingOrderCount);

  return {
    safetyScore,
    matchedMeals,
    scheduledMeals,
    weeklyStats,
    allergenScanCount,
    totalMealsDelivered: existingOrderCount,
    activeItineraries: legs.length > 0 ? 1 : 0,
    lastProcessedAt: new Date().toISOString(),
  };
}
