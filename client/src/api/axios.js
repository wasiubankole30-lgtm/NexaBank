import axios from "axios";

export const TOKEN_KEY = "nexabank_token";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

// Attach the token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const getErrorMessage = (error) => {
  const data = error.response?.data;
  if (!data) return "Cannot reach the server. Is the backend running?";
  const first = data.errors?.[0];
  return first?.message || first?.msg || data.message || "Something went wrong";
};

export default api;
