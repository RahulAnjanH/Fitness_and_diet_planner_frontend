import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api", // backend URL
});

export const registerUser = (data) => API.post("/auth/register", data);
export const loginUser = (data) => API.post("/auth/login", data);
export const calculateBMI = (data, token) =>

  API.post("/bmi/calculate", data, {
    headers: { Authorization: `${token}` },
  });
// existing imports...
export const logWater = (data, token) =>
  API.post('/water/log', data, { headers: { Authorization: `${token}` }});

export const todaysWater = (token) =>
  API.get('/water/today', { headers: { Authorization: `${token}` }});

export const setWaterTarget = (data, token) =>
  API.post('/water/target', data, { headers: { Authorization: `${token}` }});

// Diet endpoints
export const generateDiet = (data, token) =>
  API.post('/diet/generate', data, { headers: { Authorization: `${token}` }});

export const saveProfile = (data, token) =>
  API.post('/diet/profile', data, { headers: { Authorization: `${token}` }});

export const getProgressOverview = (token) =>
  API.get("/progress/overview", { headers: { Authorization: `${token}` } });