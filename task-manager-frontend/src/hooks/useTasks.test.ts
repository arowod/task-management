import { renderHook, waitFor, act } from "@testing-library/react";
import { useTasks } from "./useTasks";
import { TaskStatus } from "../types/task";
import taskService from "../services/taskService";

jest.mock("../services/taskService", () => ({
  __esModule: true,
  default: {
    getAllTasks: jest.fn(),
    createTask: jest.fn(),
    updateTask: jest.fn(),
    deleteTask: jest.fn(),
  },
}));

describe("useTasks Hook", () => {
  const mockTasks = [
    {
      id: "1",
      title: "Task 1",
      description: "Description 1",
      status: TaskStatus.PENDING,
      dueDate: "2025-12-31T23:59:59.000Z",
      createdAt: "2025-10-17T10:00:00.000Z",
      updatedAt: "2025-10-17T10:00:00.000Z",
    },
    {
      id: "2",
      title: "Task 2",
      description: null,
      status: TaskStatus.IN_PROGRESS,
      dueDate: "2025-11-30T23:59:59.000Z",
      createdAt: "2025-10-17T11:00:00.000Z",
      updatedAt: "2025-10-17T11:00:00.000Z",
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("Initial State", () => {
    test("fetches tasks on mount", async () => {
      (taskService.getAllTasks as jest.Mock).mockResolvedValue(mockTasks);

      const { result } = renderHook(() => useTasks());

      expect(result.current.loading).toBe(true);
      expect(result.current.tasks).toEqual([]);

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      expect(result.current.tasks).toEqual(mockTasks);
      expect(result.current.error).toBeNull();
    });

    test("sets error state when fetch fails", async () => {
      const errorMessage = "Failed to fetch tasks";
      (taskService.getAllTasks as jest.Mock).mockRejectedValue({
        response: { data: { message: errorMessage } },
      });

      const { result } = renderHook(() => useTasks());

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      expect(result.current.error).toBe(errorMessage);
      expect(result.current.tasks).toEqual([]);
    });

    test("handles generic error when no error message", async () => {
      (taskService.getAllTasks as jest.Mock).mockRejectedValue(
        new Error("Network error")
      );

      const { result } = renderHook(() => useTasks());

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      expect(result.current.error).toBe("Failed to fetch tasks");
    });
  });

  describe("createTask", () => {
    test("creates a new task and adds it to state", async () => {
      (taskService.getAllTasks as jest.Mock).mockResolvedValue(mockTasks);

      const newTask = {
        id: "3",
        title: "New Task",
        description: "New Description",
        status: TaskStatus.PENDING,
        dueDate: "2025-12-31T23:59:59.000Z",
        createdAt: "2025-10-17T12:00:00.000Z",
        updatedAt: "2025-10-17T12:00:00.000Z",
      };

      (taskService.createTask as jest.Mock).mockResolvedValue(newTask);

      const { result } = renderHook(() => useTasks());

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      await act(async () => {
        await result.current.createTask({
          title: "New Task",
          description: "New Description",
          status: TaskStatus.PENDING,
          dueDate: "2025-12-31T23:59:59.000Z",
        });
      });

      expect(result.current.tasks).toHaveLength(3);
      expect(result.current.tasks[2]).toEqual(newTask);
      expect(taskService.createTask).toHaveBeenCalledTimes(1);
    });
  });

  describe("updateTask", () => {
    test("updates an existing task in state", async () => {
      (taskService.getAllTasks as jest.Mock).mockResolvedValue(mockTasks);

      const updatedTask = {
        ...mockTasks[0],
        status: TaskStatus.COMPLETED,
      };

      (taskService.updateTask as jest.Mock).mockResolvedValue(updatedTask);

      const { result } = renderHook(() => useTasks());

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      await act(async () => {
        await result.current.updateTask("1", { status: TaskStatus.COMPLETED });
      });

      expect(result.current.tasks[0].status).toBe(TaskStatus.COMPLETED);
      expect(taskService.updateTask).toHaveBeenCalledWith("1", {
        status: TaskStatus.COMPLETED,
      });
    });
  });

  describe("deleteTask", () => {
    test("deletes a task from state", async () => {
      (taskService.getAllTasks as jest.Mock).mockResolvedValue(mockTasks);
      (taskService.deleteTask as jest.Mock).mockResolvedValue(undefined);

      const { result } = renderHook(() => useTasks());

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      expect(result.current.tasks).toHaveLength(2);

      await act(async () => {
        await result.current.deleteTask("1");
      });

      expect(result.current.tasks).toHaveLength(1);
      expect(result.current.tasks[0].id).toBe("2");
      expect(taskService.deleteTask).toHaveBeenCalledWith("1");
    });
  });

  describe("refreshTasks", () => {
    test("refreshes task list", async () => {
      (taskService.getAllTasks as jest.Mock).mockResolvedValue(mockTasks);

      const { result } = renderHook(() => useTasks());

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      expect(result.current.tasks).toHaveLength(2);

      const newMockTasks = [
        ...mockTasks,
        {
          id: "3",
          title: "Task 3",
          description: null,
          status: TaskStatus.PENDING,
          dueDate: "2025-12-31T23:59:59.000Z",
          createdAt: "2025-10-17T12:00:00.000Z",
          updatedAt: "2025-10-17T12:00:00.000Z",
        },
      ];

      (taskService.getAllTasks as jest.Mock).mockResolvedValue(newMockTasks);

      await act(async () => {
        await result.current.refreshTasks();
      });

      expect(result.current.tasks).toHaveLength(3);
    });
  });
});
