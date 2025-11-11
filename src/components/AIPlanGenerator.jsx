// src/components/AIPlanGenerator.jsx
import React, { useState, useEffect } from "react";
import { generatePlan } from "../services/aiApiClient";

/**
 * AIPlanGenerator (styling fixed so labels are visible)
 *
 * Props:
 * - initialProfile (optional)
 */
export default function AIPlanGenerator({ initialProfile }) {
  const [profile, setProfile] = useState(() =>
    initialProfile || {
      age: 30,
      sex: "male",
      heightCm: 170,
      weightKg: 70,
      bmi: null,
      activityLevel: "moderate",
      goal: "maintain",
      dietaryPreferences: [],
      healthConditions: [],
      allergies: [],
      mealsPerDay: 3,
      notes: "",
    }
  );

  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (initialProfile) setProfile((prev) => ({ ...prev, ...initialProfile }));
  }, [initialProfile]);

  function onProfileChange(key, value) {
    setProfile((prev) => ({ ...prev, [key]: value }));
  }

  async function handleGenerate(e) {
    e && e.preventDefault();
    setError(null);
    setPlan(null);
    setLoading(true);
    try {
      const payload = {
        ...profile,
        dietaryPreferences: Array.isArray(profile.dietaryPreferences)
          ? profile.dietaryPreferences
          : String(profile.dietaryPreferences || "")
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean),
        healthConditions: Array.isArray(profile.healthConditions)
          ? profile.healthConditions
          : String(profile.healthConditions || "")
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean),
        allergies: Array.isArray(profile.allergies)
          ? profile.allergies
          : String(profile.allergies || "")
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean),
        mealsPerDay: Number(profile.mealsPerDay) || 3,
      };

      const resp = await generatePlan(payload);
      if (resp?.ok && resp.plan) {
        setPlan(resp.plan);
      } else {
        setError(resp?.error || "Unexpected response from server");
      }
    } catch (err) {
      console.error("API error:", err);
      const message = err?.response?.data?.error || err?.message || "Request failed";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  // small input style common classes
  const inputBase = "w-full px-4 py-3 border border-gray-300 rounded-lg bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all";
  const selectBase = "w-full px-4 py-3 border border-gray-300 rounded-lg bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all";

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-purple-50 to-pink-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="text-4xl font-bold text-gray-900 mb-2">🤖 AI Diet & Workout Generator</h2>
          <p className="text-lg text-gray-600">
            Get intelligent, personalized diet and workout plans powered by AI
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
          <form onSubmit={handleGenerate} className="space-y-6">
            {error && (
              <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Age</label>
                <input
                  type="number"
                  value={profile.age || ""}
                  onChange={(e) => onProfileChange("age", Number(e.target.value))}
                  className={inputBase}
                  placeholder="Enter age"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Sex</label>
                <select
                  value={profile.sex}
                  onChange={(e) => onProfileChange("sex", e.target.value)}
                  className={selectBase}
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Height (cm)</label>
                <input
                  type="number"
                  value={profile.heightCm || ""}
                  onChange={(e) => onProfileChange("heightCm", Number(e.target.value))}
                  className={inputBase}
                  placeholder="e.g., 170"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Weight (kg)</label>
                <input
                  type="number"
                  value={profile.weightKg || ""}
                  onChange={(e) => onProfileChange("weightKg", Number(e.target.value))}
                  className={inputBase}
                  placeholder="e.g., 70"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Activity Level</label>
                <select
                  value={profile.activityLevel}
                  onChange={(e) => onProfileChange("activityLevel", e.target.value)}
                  className={selectBase}
                >
                  <option value="sedentary">Sedentary</option>
                  <option value="light">Light</option>
                  <option value="moderate">Moderate</option>
                  <option value="active">Active</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Goal</label>
                <select value={profile.goal} onChange={(e) => onProfileChange("goal", e.target.value)} className={selectBase}>
                  <option value="weight_loss">Weight Loss</option>
                  <option value="maintain">Maintain</option>
                  <option value="gain_muscle">Gain Muscle</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Dietary Preferences (comma separated)</label>
              <input
                type="text"
                value={Array.isArray(profile.dietaryPreferences) ? profile.dietaryPreferences.join(", ") : profile.dietaryPreferences || ""}
                onChange={(e) => onProfileChange("dietaryPreferences", e.target.value)}
                className={inputBase}
                placeholder="e.g., vegetarian, no dairy"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Health Conditions (comma separated)</label>
              <input
                type="text"
                value={Array.isArray(profile.healthConditions) ? profile.healthConditions.join(", ") : profile.healthConditions || ""}
                onChange={(e) => onProfileChange("healthConditions", e.target.value)}
                className={inputBase}
                placeholder="e.g., diabetes, hypertension"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Allergies (comma separated)</label>
              <input
                type="text"
                value={Array.isArray(profile.allergies) ? profile.allergies.join(", ") : profile.allergies || ""}
                onChange={(e) => onProfileChange("allergies", e.target.value)}
                className={inputBase}
                placeholder="e.g., peanuts, shellfish"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Meals per Day</label>
              <input
                type="number"
                min="1"
                max="6"
                value={profile.mealsPerDay}
                onChange={(e) => onProfileChange("mealsPerDay", Number(e.target.value) || 3)}
                className={inputBase}
                placeholder="e.g., 3"
              />
            </div>

            <div className="flex items-center gap-3">
              <button 
                type="submit" 
                disabled={loading} 
                className="flex-1 py-3 px-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-medium rounded-lg transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Generating..." : "Generate Plan"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setPlan(null);
                  setError(null);
                }}
                className="px-4 py-3 border border-gray-300 rounded-lg bg-white text-gray-700 hover:bg-gray-50 font-medium transition-colors"
              >
                Clear
              </button>
            </div>
          </form>
        </div>

      {plan && (
        <div className="mt-8 bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
          <div className="mb-6">
            <h3 className="text-3xl font-bold text-gray-900 mb-2">Generated Plan</h3>
            <div className="h-1 w-20 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-purple-50 rounded-lg p-4 border border-purple-100">
              <div className="text-sm text-gray-600 mb-1">Calories</div>
              <div className="text-2xl font-bold text-gray-900">{plan.diet?.calorieTarget ?? "-"} kcal</div>
            </div>
            <div className="bg-pink-50 rounded-lg p-4 border border-pink-100">
              <div className="text-sm text-gray-600 mb-1">Protein</div>
              <div className="text-2xl font-bold text-gray-900">{plan.diet?.macroTargets?.protein_g ?? "-"}g</div>
            </div>
            <div className="bg-blue-50 rounded-lg p-4 border border-blue-100">
              <div className="text-sm text-gray-600 mb-1">Carbs / Fat</div>
              <div className="text-lg font-bold text-gray-900">
                {plan.diet?.macroTargets?.carbs_g ?? "-"}g / {plan.diet?.macroTargets?.fat_g ?? "-"}g
              </div>
            </div>
          </div>

          {/* Diet Plan */}
          <div className="mb-8">
            <h4 className="text-2xl font-semibold text-gray-900 mb-4">🍽️ Meal Plan</h4>
            <div className="space-y-4">
              {Array.isArray(plan.diet?.days) &&
                plan.diet.days.map((day, idx) => (
                  <div key={idx} className="border border-gray-200 rounded-xl p-6 bg-gray-50">
                    <div className="flex items-center justify-between mb-4">
                      <div className="font-semibold text-lg text-gray-900">{day.dayLabel}</div>
                      <div className="text-sm text-gray-600 bg-white px-3 py-1 rounded-full">{day.totalCalories} kcal</div>
                    </div>
                    <div className="space-y-4">
                      {Array.isArray(day.meals) &&
                        day.meals.map((meal, mi) => (
                          <div key={mi} className="bg-white rounded-lg p-4 border border-gray-100">
                            <div className="flex items-center justify-between mb-2">
                              <div className="font-medium text-gray-900">{meal.mealName}</div>
                              <div className="text-sm text-gray-600">{meal.calories} kcal</div>
                            </div>
                            <ul className="list-disc ml-5 space-y-1 text-sm text-gray-700">
                              {Array.isArray(meal.items) && meal.items.map((it, ii) => <li key={ii}>{it}</li>)}
                            </ul>
                            {meal.macros && (
                              <div className="mt-2 text-xs text-gray-500">
                                Protein {meal.macros.protein_g}g • Fat {meal.macros.fat_g}g • Carbs {meal.macros.carbs_g}g
                              </div>
                            )}
                          </div>
                        ))}
                    </div>
                  </div>
                ))}
            </div>
          </div>

          {/* Workout Plan */}
          <div className="mb-8">
            <h4 className="text-2xl font-semibold text-gray-900 mb-4">💪 Workout Plan</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div className="bg-orange-50 rounded-lg p-4 border border-orange-100">
                <div className="text-sm text-gray-600 mb-1">Level</div>
                <div className="text-lg font-bold text-gray-900 capitalize">{plan.workout?.level ?? "-"}</div>
              </div>
              <div className="bg-orange-50 rounded-lg p-4 border border-orange-100">
                <div className="text-sm text-gray-600 mb-1">Sessions per Week</div>
                <div className="text-lg font-bold text-gray-900">{plan.workout?.sessionsPerWeek ?? "-"}</div>
              </div>
            </div>

            <div className="space-y-4">
              {Array.isArray(plan.workout?.sessions) &&
                plan.workout.sessions.map((s, i) => (
                  <div key={i} className="border border-gray-200 rounded-xl p-6 bg-white">
                    <div className="flex items-center justify-between mb-4">
                      <div className="font-semibold text-lg text-gray-900">{s.name}</div>
                      <div className="text-sm text-gray-600 bg-orange-50 px-3 py-1 rounded-full">{s.durationMinutes} min</div>
                    </div>
                    <ul className="space-y-2">
                      {Array.isArray(s.exercises) && s.exercises.map((ex, ei) => (
                        <li key={ei} className="flex items-start p-3 bg-gray-50 rounded-lg">
                          <span className="text-orange-500 mr-3 font-bold">•</span>
                          <div className="flex-1">
                            <strong className="text-gray-900">{ex.name}</strong>
                            <span className="text-gray-600 ml-2">— {ex.reps_or_duration}</span>
                            {ex.notes && <div className="text-sm text-gray-500 mt-1">{ex.notes}</div>}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
            </div>
          </div>

          {/* Safety Notes */}
          {plan._safetyNotes && (
            <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-lg mb-4">
              <h5 className="font-semibold text-yellow-900 mb-2">⚠️ Safety Notes</h5>
              <ul className="space-y-1 ml-5 list-disc text-sm text-yellow-800">
                {plan._safetyNotes.map((n, ni) => <li key={ni}>{n}</li>)}
              </ul>
            </div>
          )}

          {plan.metadata?.generatedAt && (
            <div className="text-xs text-gray-500 text-center pt-4 border-t border-gray-200">
              Generated at: {plan.metadata.generatedAt}
            </div>
          )}
        </div>
      )}
      </div>
    </div>
  );
}
