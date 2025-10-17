import { useState, useEffect, useCallback } from "react";
import { Task, CreateTaskInput, UpdateTaskInput } from "../types/task";
import taskService from "../services/taskService";

export const useTasks = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await taskService.getAllTasks();
      setTasks(data);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to fetch tasks");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const createTask = async (taskData: CreateTaskInput): Promise<void> => {
    try {
      setError(null);
      const newTask = await taskService.createTask(taskData);
      setTasks((prev) => [...prev, newTask]);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to create task");
      throw err;
    }
  };

  const updateTask = async (
    id: string,
    updates: UpdateTaskInput
  ): Promise<void> => {
    try {
      setError(null);
      const updatedTask = await taskService.updateTask(id, updates);
      setTasks((prev) =>
        prev.map((task) => (task.id === id ? updatedTask : task))
      );
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to update task");
      throw err;
    }
  };

  const deleteTask = async (id: string): Promise<void> => {
    try {
      setError(null);
      await taskService.deleteTask(id);
      setTasks((prev) => prev.filter((task) => task.id !== id));
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to delete task");
      throw err;
    }
  };

  return {
    tasks,
    loading,
    error,
    createTask,
    updateTask,
    deleteTask,
    refreshTasks: fetchTasks,
  };
};
