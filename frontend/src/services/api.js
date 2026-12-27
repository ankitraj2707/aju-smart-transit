import axios from "axios";

const API_URL = import.meta.env.VITE_API_BASE_URL;

if (!API_URL && import.meta.env.PROD) {
  throw new Error("VITE_API_BASE_URL is missing in production!");
}

const api = axios.create({
  baseURL: API_URL || "http://localhost:5000/api/v1",

  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token =
    localStorage.getItem("aju_token") || localStorage.getItem("token");

  if (token && token !== "undefined" && token !== "null") {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default api;
