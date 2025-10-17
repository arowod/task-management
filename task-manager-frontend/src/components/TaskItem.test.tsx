import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { TaskItem } from "./TaskItem";
import { TaskStatus } from "../types/task";

describe("TaskItem Component", () => {
  const mockOnEdit = jest.fn();
  const mockOnDelete = jest.fn();

  const mockTask = {
    id: "1",
    title: "Test Task",
    description: "Test Description",
    status: TaskStatus.PENDING,
    dueDate: "2025-12-31T23:59:59.000Z",
    createdAt: "2025-10-17T10:00:00.000Z",
    updatedAt: "2025-10-17T10:00:00.000Z",
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("renders task information correctly", () => {
    render(
      <TaskItem task={mockTask} onEdit={mockOnEdit} onDelete={mockOnDelete} />
    );

    expect(screen.getByText("Test Task")).toBeInTheDocument();
    expect(screen.getByText("Test Description")).toBeInTheDocument();
    expect(screen.getByText("Pending")).toBeInTheDocument();
  });

  test("renders task without description", () => {
    const taskWithoutDescription = { ...mockTask, description: null };
    render(
      <TaskItem
        task={taskWithoutDescription}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
      />
    );

    expect(screen.getByText("Test Task")).toBeInTheDocument();
    expect(screen.queryByText("Test Description")).not.toBeInTheDocument();
  });

  test("calls onEdit when Edit button is clicked", () => {
    render(
      <TaskItem task={mockTask} onEdit={mockOnEdit} onDelete={mockOnDelete} />
    );

    const editButton = screen.getByText("Edit");
    fireEvent.click(editButton);

    expect(mockOnEdit).toHaveBeenCalledWith(mockTask);
    expect(mockOnEdit).toHaveBeenCalledTimes(1);
  });

  test("shows delete confirmation when Delete button is clicked", () => {
    render(
      <TaskItem task={mockTask} onEdit={mockOnEdit} onDelete={mockOnDelete} />
    );

    const deleteButton = screen.getByText("Delete");
    fireEvent.click(deleteButton);

    expect(screen.getByText(/are you sure/i)).toBeInTheDocument();
    expect(screen.getByText("Confirm Delete")).toBeInTheDocument();
  });

  test("calls onDelete when Confirm Delete is clicked", async () => {
    mockOnDelete.mockResolvedValue(undefined);
    render(
      <TaskItem task={mockTask} onEdit={mockOnEdit} onDelete={mockOnDelete} />
    );

    const deleteButton = screen.getByText("Delete");
    fireEvent.click(deleteButton);

    const confirmButton = screen.getByText("Confirm Delete");
    fireEvent.click(confirmButton);

    await waitFor(() => {
      expect(mockOnDelete).toHaveBeenCalledWith("1");
      expect(mockOnDelete).toHaveBeenCalledTimes(1);
    });
  });

  test("cancels deletion when Cancel is clicked", async () => {
    render(
      <TaskItem task={mockTask} onEdit={mockOnEdit} onDelete={mockOnDelete} />
    );

    const deleteButton = screen.getByText("Delete");
    fireEvent.click(deleteButton);

    const cancelButtons = screen.getAllByText("Cancel");
    fireEvent.click(cancelButtons[0]);

    await waitFor(() => {
      expect(screen.queryByText(/are you sure/i)).not.toBeInTheDocument();
    });

    expect(mockOnDelete).not.toHaveBeenCalled();
  });

  test("disables buttons while deleting", async () => {
    mockOnDelete.mockImplementation(() => new Promise(() => {}));
    render(
      <TaskItem task={mockTask} onEdit={mockOnEdit} onDelete={mockOnDelete} />
    );

    const deleteButton = screen.getByText("Delete");
    fireEvent.click(deleteButton);

    const confirmButton = screen.getByText("Confirm Delete");
    fireEvent.click(confirmButton);

    await waitFor(() => {
      expect(confirmButton).toBeDisabled();
    });
  });

  test("displays overdue indicator for past due dates", () => {
    const overdueTask = {
      ...mockTask,
      dueDate: "2020-01-01T00:00:00.000Z",
    };

    render(
      <TaskItem
        task={overdueTask}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
      />
    );

    const dueDateElement = screen.getByText(/overdue/i);
    expect(dueDateElement).toHaveClass("text-red-600");
  });

  test("renders different status badges correctly", () => {
    const statuses = [
      { status: TaskStatus.PENDING, label: "Pending" },
      { status: TaskStatus.IN_PROGRESS, label: "In Progress" },
      { status: TaskStatus.COMPLETED, label: "Completed" },
      { status: TaskStatus.CANCELLED, label: "Cancelled" },
    ];

    statuses.forEach(({ status, label }) => {
      const taskWithStatus = { ...mockTask, status };
      const { unmount } = render(
        <TaskItem
          task={taskWithStatus}
          onEdit={mockOnEdit}
          onDelete={mockOnDelete}
        />
      );

      expect(screen.getByText(label)).toBeInTheDocument();
      unmount();
    });
  });
});
