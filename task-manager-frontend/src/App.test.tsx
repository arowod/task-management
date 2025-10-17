import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import App from "./App";
import { TaskStatus } from "./types/task";

import taskService from "./services/taskService";

jest.mock("./services/taskService", () => ({
  __esModule: true,
  default: {
    getAllTasks: jest.fn(),
    getTaskById: jest.fn(),
    createTask: jest.fn(),
    updateTask: jest.fn(),
    deleteTask: jest.fn(),
  },
}));

const mockTasks = [
  {
    id: "1",
    title: "Test Task 1",
    description: "Test description 1",
    status: TaskStatus.PENDING,
    dueDate: "2025-12-31T23:59:59.000Z",
    createdAt: "2025-10-17T10:00:00.000Z",
    updatedAt: "2025-10-17T10:00:00.000Z",
  },
  {
    id: "2",
    title: "Test Task 2",
    description: null,
    status: TaskStatus.IN_PROGRESS,
    dueDate: "2025-11-30T23:59:59.000Z",
    createdAt: "2025-10-17T11:00:00.000Z",
    updatedAt: "2025-10-17T11:00:00.000Z",
  },
];

describe("App Component", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("renders app header", async () => {
    (taskService.getAllTasks as jest.Mock).mockResolvedValue([]);
    render(<App />);

    expect(screen.getByText("Task Management System")).toBeInTheDocument();
    expect(screen.getByText("New Task")).toBeInTheDocument();
  });

  test("displays tasks after loading", async () => {
    (taskService.getAllTasks as jest.Mock).mockResolvedValue(mockTasks);
    render(<App />);

    await screen.findByText("Test Task 1");
    await screen.findByText("Test Task 2");
  });

  test("displays empty state when no tasks", async () => {
    (taskService.getAllTasks as jest.Mock).mockResolvedValue([]);
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText("No tasks")).toBeInTheDocument();
    });
  });

  test("opens modal when New Task button is clicked", async () => {
    (taskService.getAllTasks as jest.Mock).mockResolvedValue([]);
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText("New Task")).toBeInTheDocument();
    });

    const newTaskButton = screen.getByText("New Task");
    fireEvent.click(newTaskButton);

    await waitFor(() => {
      expect(screen.getByText("Create New Task")).toBeInTheDocument();
    });
  });

  test("displays error message when API fails", async () => {
    const errorMessage = "Failed to fetch tasks";
    (taskService.getAllTasks as jest.Mock).mockRejectedValue({
      response: { data: { message: errorMessage } },
    });

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText(errorMessage)).toBeInTheDocument();
    });
  });

  test("filters tasks by status", async () => {
    (taskService.getAllTasks as jest.Mock).mockResolvedValue(mockTasks);
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText("Test Task 1")).toBeInTheDocument();
    });

    const filterSelect = screen.getByLabelText("Filter:");
    fireEvent.change(filterSelect, { target: { value: TaskStatus.PENDING } });

    expect(screen.getByText("Test Task 1")).toBeInTheDocument();
    expect(screen.queryByText("Test Task 2")).not.toBeInTheDocument();
  });
});
