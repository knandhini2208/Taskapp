// services/taskService.js
// Functions for task API calls (CRUD)

import api from "./api";

// Get all tasks (with optional filters)
export const getTasks = async (filters = {}) => {
  const params = new URLSearchParams();
  if (filters.status) params.append("status", filters.status);
  if (filters.priority) params.append("priority", filters.priority);
  if (filters.search) params.append("search", filters.search);

  const { data } = await api.get(`/tasks?${params.toString()}`);
  return data;
};

// Create a new task
export const createTask = async (taskData) => {
  const { data } = await api.post("/tasks", taskData);
  return data;
};

// Update an existing task
export const updateTask = async (id, taskData) => {
  const { data } = await api.put(`/tasks/${id}`, taskData);
  return data;
};

// Delete a task
export const deleteTask = async (id) => {
  const { data } = await api.delete(`/tasks/${id}`);
  return data;
};
