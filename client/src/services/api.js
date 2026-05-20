// services/api.js
// Centralized API configuration using Axios
// All API calls go through here

import axios from "axios";

// Create an axios instance with base URL
const api = axios.create({
  baseURL: "/api", // Uses Vite proxy → http://localhost:5000/api
});

// ─── Request Interceptor ─────────────────────────────────────
// Automatically attach the JWT token to every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Response Interceptor ────────────────────────────────────
// Handle 401 errors globally (token expired/invalid)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear invalid token and redirect to login
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default api;
