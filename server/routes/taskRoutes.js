// routes/taskRoutes.js
// Defines the URL paths for task CRUD operations

const express = require("express");
const router = express.Router();
const {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
} = require("../controllers/taskController");
const { protect } = require("../middleware/auth");

// All task routes require authentication — protect middleware checks the JWT
router.get("/", protect, getTasks);       // GET  /api/tasks
router.post("/", protect, createTask);    // POST /api/tasks
router.put("/:id", protect, updateTask); // PUT  /api/tasks/:id
router.delete("/:id", protect, deleteTask); // DELETE /api/tasks/:id

module.exports = router;
