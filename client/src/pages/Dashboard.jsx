// pages/Dashboard.jsx
// Main dashboard — task list, filters, search, add task

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../context/AuthContext";
import * as taskService from "../services/taskService";
import TaskCard from "../components/TaskCard";
import TaskForm from "../components/TaskForm";
import useSocket from "../hooks/useSocket";

const Dashboard = () => {
  const { user, logout } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  // Filter state
  const [filters, setFilters] = useState({
    status: "",
    priority: "",
    search: "",
  });

  // ─── Fetch tasks from API ────────────────────────────────
  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      const data = await taskService.getTasks(filters);
      setTasks(data);
    } catch (err) {
      console.error("Failed to fetch tasks:", err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // ─── Real-time Socket.io updates ─────────────────────────
  useSocket({
    // When a task is created elsewhere (e.g., another tab), add it
    onTaskCreated: (newTask) => {
      setTasks((prev) => [newTask, ...prev]);
    },
    // When a task is updated elsewhere, update it in the list
    onTaskUpdated: (updatedTask) => {
      setTasks((prev) =>
        prev.map((t) => (t._id === updatedTask._id ? updatedTask : t))
      );
    },
    // When a task is deleted elsewhere, remove it
    onTaskDeleted: (taskId) => {
      setTasks((prev) => prev.filter((t) => t._id !== taskId));
    },
  });

  // ─── CRUD Handlers ───────────────────────────────────────

  const handleCreate = async (formData) => {
    const newTask = await taskService.createTask(formData);
    setTasks((prev) => [newTask, ...prev]);
  };

  const handleUpdate = async (formData) => {
    const updated = await taskService.updateTask(editingTask._id, formData);
    setTasks((prev) =>
      prev.map((t) => (t._id === updated._id ? updated : t))
    );
    setEditingTask(null);
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this task?")) return;
    await taskService.deleteTask(id);
    setTasks((prev) => prev.filter((t) => t._id !== id));
  };

  const handleToggleStatus = async (task) => {
    const newStatus = task.status === "pending" ? "completed" : "pending";
    const updated = await taskService.updateTask(task._id, { status: newStatus });
    setTasks((prev) =>
      prev.map((t) => (t._id === updated._id ? updated : t))
    );
  };

  const handleEdit = (task) => {
    setEditingTask(task);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingTask(null);
  };

  // ─── Stats ───────────────────────────────────────────────
  const total = tasks.length;
  const completed = tasks.filter((t) => t.status === "completed").length;
  const pending = total - completed;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ── Navbar ─────────────────────────────────────────── */}
      <nav className="bg-white border-b shadow-sm sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white text-sm font-bold">✓</span>
            </div>
            <span className="font-bold text-gray-800 text-lg">TaskApp</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-500 hidden sm:block">
              Hi, {user?.name} 👋
            </span>
            <button
              onClick={logout}
              className="text-sm text-gray-500 hover:text-red-500 border border-gray-200 px-3 py-1.5 rounded-lg hover:border-red-200 transition"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-4 py-6">
        {/* ── Stats Cards ─────────────────────────────────── */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            { label: "Total", value: total, color: "blue" },
            { label: "Pending", value: pending, color: "amber" },
            { label: "Done", value: completed, color: "green" },
          ].map(({ label, value, color }) => (
            <div key={label} className="bg-white rounded-xl p-4 shadow-sm border text-center">
              <p className={`text-2xl font-bold text-${color}-600`}>{value}</p>
              <p className="text-xs text-gray-500 mt-1">{label}</p>
            </div>
          ))}
        </div>

        {/* ── Toolbar: Search + Filters + Add Button ──────── */}
        <div className="bg-white rounded-xl border shadow-sm p-4 mb-4">
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Search */}
            <input
              type="text"
              placeholder="🔍 Search tasks..."
              value={filters.search}
              onChange={(e) =>
                setFilters({ ...filters, search: e.target.value })
              }
              className="flex-1 border border-gray-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            {/* Status filter */}
            <select
              value={filters.status}
              onChange={(e) =>
                setFilters({ ...filters, status: e.target.value })
              }
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
            </select>

            {/* Priority filter */}
            <select
              value={filters.priority}
              onChange={(e) =>
                setFilters({ ...filters, priority: e.target.value })
              }
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Priority</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>

            {/* Add Task button */}
            <button
              onClick={() => setShowForm(true)}
              className="bg-blue-600 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition whitespace-nowrap"
            >
              + Add Task
            </button>
          </div>
        </div>

        {/* ── Task List ───────────────────────────────────── */}
        {loading ? (
          <div className="text-center py-16 text-gray-400">
            <div className="animate-spin w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full mx-auto mb-3"></div>
            Loading tasks...
          </div>
        ) : tasks.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <div className="text-5xl mb-3">📋</div>
            <p className="font-medium">No tasks found</p>
            <p className="text-sm mt-1">
              {Object.values(filters).some(Boolean)
                ? "Try clearing your filters"
                : "Click \"+ Add Task\" to get started"}
            </p>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {tasks.map((task) => (
              <TaskCard
                key={task._id}
                task={task}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onToggleStatus={handleToggleStatus}
              />
            ))}
          </div>
        )}
      </div>

      {/* ── Task Form Modal ──────────────────────────────── */}
      {showForm && (
        <TaskForm
          onSubmit={editingTask ? handleUpdate : handleCreate}
          onClose={handleCloseForm}
          editingTask={editingTask}
        />
      )}
    </div>
  );
};

export default Dashboard;
