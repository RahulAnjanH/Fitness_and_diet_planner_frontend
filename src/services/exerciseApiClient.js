import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api/exercise",
});

API.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `${token}`;
    }
  }
  return config;
});

export async function searchExerciseGifs(query) {
  const res = await API.get("/search", { params: { q: query } });
  return res.data;
}

export async function testExerciseDb() {
  const res = await API.get("/test");
  return res.data;
}

export default { searchExerciseGifs, testExerciseDb };


