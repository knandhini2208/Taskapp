// hooks/useSocket.js
// Custom hook to connect to Socket.io and listen for real-time task events

import { useEffect, useRef } from "react";
import { io } from "socket.io-client";
import { useAuth } from "../context/AuthContext";

const useSocket = ({ onTaskCreated, onTaskUpdated, onTaskDeleted }) => {
  const { user } = useAuth();
  const socketRef = useRef(null);

  useEffect(() => {
    if (!user) return;

    // Connect to the backend Socket.io server
    socketRef.current = io("http://localhost:5000");

    // Join the user's private room so they only receive their own events
    socketRef.current.emit("join", user._id);

    // Listen for real-time events
    socketRef.current.on("taskCreated", (task) => {
      if (onTaskCreated) onTaskCreated(task);
    });

    socketRef.current.on("taskUpdated", (task) => {
      if (onTaskUpdated) onTaskUpdated(task);
    });

    socketRef.current.on("taskDeleted", (taskId) => {
      if (onTaskDeleted) onTaskDeleted(taskId);
    });

    // Cleanup: disconnect when component unmounts
    return () => {
      socketRef.current.disconnect();
    };
  }, [user]);

  return socketRef.current;
};

export default useSocket;
