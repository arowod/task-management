import axios from "axios";
import { Task, CreateTaskInput } from "../types/task";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:3001/api";

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export const taskService = {
  createTask: async (task: CreateTaskInput): Promise<Task> => {
    const response = await api.post<Task>("/tasks", task);
    return response.data;
  },
};

export default taskService;
