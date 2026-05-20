// components/TaskCard.jsx
// Displays a single task with edit/delete actions

const priorityColors = {
  low: "bg-emerald-100 text-emerald-700",
  medium: "bg-amber-100 text-amber-700",
  high: "bg-red-100 text-red-700",
};

const TaskCard = ({ task, onEdit, onDelete, onToggleStatus }) => {
  const isCompleted = task.status === "completed";

  // Format due date nicely
  const formatDate = (dateStr) => {
    if (!dateStr) return null;
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  // Check if task is overdue
  const isOverdue =
    task.dueDate &&
    new Date(task.dueDate) < new Date() &&
    !isCompleted;

  return (
    <div
      className={`bg-white rounded-xl border p-4 shadow-sm transition-all hover:shadow-md ${
        isCompleted ? "opacity-60" : ""
      }`}
    >
      {/* Top row: checkbox + title + priority badge */}
      <div className="flex items-start gap-3">
        {/* Toggle completion checkbox */}
        <button
          onClick={() => onToggleStatus(task)}
          className={`mt-1 w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-colors ${
            isCompleted
              ? "bg-green-500 border-green-500"
              : "border-gray-300 hover:border-green-400"
          }`}
        >
          {isCompleted && (
            <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" />
            </svg>
          )}
        </button>

        <div className="flex-1 min-w-0">
          {/* Task title */}
          <h3
            className={`font-semibold text-gray-800 truncate ${
              isCompleted ? "line-through text-gray-400" : ""
            }`}
          >
            {task.title}
          </h3>

          {/* Description */}
          {task.description && (
            <p className="text-sm text-gray-500 mt-1 line-clamp-2">
              {task.description}
            </p>
          )}
        </div>

        {/* Priority badge */}
        <span
          className={`text-xs font-medium px-2 py-1 rounded-full flex-shrink-0 ${
            priorityColors[task.priority]
          }`}
        >
          {task.priority}
        </span>
      </div>

      {/* Bottom row: due date + action buttons */}
      <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
        {/* Due date */}
        <span
          className={`text-xs ${
            isOverdue ? "text-red-500 font-medium" : "text-gray-400"
          }`}
        >
          {task.dueDate
            ? `${isOverdue ? "⚠ Overdue · " : "📅 "}${formatDate(task.dueDate)}`
            : "No due date"}
        </span>

        {/* Edit / Delete buttons */}
        <div className="flex gap-2">
          <button
            onClick={() => onEdit(task)}
            className="text-xs text-blue-500 hover:text-blue-700 font-medium px-2 py-1 rounded hover:bg-blue-50 transition"
          >
            Edit
          </button>
          <button
            onClick={() => onDelete(task._id)}
            className="text-xs text-red-400 hover:text-red-600 font-medium px-2 py-1 rounded hover:bg-red-50 transition"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
