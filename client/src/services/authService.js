// services/authService.js
// Functions for authentication API calls

import api from "./api";

// Register a new user
export const register = async (name, email, password) => {
  const { data } = await api.post("/auth/register", { name, email, password });
  return data;
};

// Login an existing user
export const login = async (email, password) => {
  const { data } = await api.post("/auth/login", { email, password });
  return data;
};
