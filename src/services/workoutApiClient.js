// frontend/src/services/workoutApiClient.js
import axios from "axios";

const BASE = import.meta.env.VITE_API_BASE || "http://localhost:5000";

const client = axios.create({
  baseURL: BASE,
  timeout: 60000,
});

client.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `${token}`;
    }
  }
  return config;
});

export async function fetchWorkoutsList() {
  const resp = await client.get("/api/workouts");
  return resp.data;
}

export async function fetchWorkoutById(id) {
  const resp = await client.get(`/api/workouts/${id}`);
  return resp.data;
}

export async function postWorkoutLog(id, payload) {
  const resp = await client.post(`/api/workouts/${id}/log`, payload);
  return resp.data;
}

export default { fetchWorkoutsList, fetchWorkoutById, postWorkoutLog };
