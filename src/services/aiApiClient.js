// src/services/aiApiClient.js
import axios from "axios";

const BASE = import.meta.env.VITE_API_BASE || "http://localhost:5000";

const client = axios.create({
  baseURL: BASE,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 90000,
});

/**
 * generatePlan
 * Calls the backend endpoint that returns a structured diet + workout plan.
 * Note: backend endpoint in your project: /api/diet/generate1
 *
 * @param {Object} profile - user profile object (age, sex, heightCm, weightKg, bmi, activityLevel, goal, dietaryPreferences, healthConditions, allergies, mealsPerDay, notes)
 */
export async function generatePlan(profile) {
  const resp = await client.post("/api/diet/generate1", profile);
  return resp.data; // backend returns { ok: true, plan: {...} } on success
}

export default {
  generatePlan,
};
