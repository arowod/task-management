import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { TaskStatus } from "./types/task";
import App from "./App";
import taskService from "./services/taskService";

jest.mock("./services/taskService");

const mockTaskService = taskService as jest.Mocked<typeof taskService>;

describe("Task Manager App", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders app header", () => {
    render(<App />);
    expect(screen.getByText("Task Manager")).toBeInTheDocument();
  });

  it("successfully creates a task", async () => {
    const mockTask = {
      id: "123",
      title: "Test Task",
      description: "Test Description",
      status: TaskStatus.PENDING,
      dueDate: "2025-12-31T23:59:59.000Z",
      createdAt: "2025-12-08T10:00:00.000Z",
      updatedAt: "2025-12-08T10:00:00.000Z",
    };

    mockTaskService.createTask.mockResolvedValue(mockTask);

    render(<App />);

    const titleInput = screen.getByLabelText(/title/i);
    const dueDateInput = screen.getByLabelText(/due date/i);

    fireEvent.change(titleInput, { target: { value: "Test Task" } });
    fireEvent.change(dueDateInput, { target: { value: "2025-12-31T23:59" } });

    const submitButton = screen.getByRole("button", { name: /create task/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText("Task Created Successfully!")).toBeInTheDocument();
    });
  });

  it("displays error on failed creation", async () => {
    mockTaskService.createTask.mockRejectedValue({
      response: { data: { message: "Title is required" } },
    });

    render(<App />);

    const submitButton = screen.getByRole("button", { name: /create task/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText("Title is required")).toBeInTheDocument();
    });
  });
});