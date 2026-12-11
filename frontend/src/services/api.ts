import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:4000/api",
});

api.interceptors.request.use((config) => {
  const stored = localStorage.getItem("event-ticket-auth");
  if (stored) {
    const auth = JSON.parse(stored) as { token?: string };
    if (auth.token) config.headers.Authorization = `Bearer ${auth.token}`;
  }
  return config;
});
