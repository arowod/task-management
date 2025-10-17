import { render, screen, fireEvent } from "@testing-library/react";
import { TaskList } from "./TaskList";
import { TaskStatus } from "../types/task";

describe("TaskList Component", () => {
  const mockOnEdit = jest.fn();
  const mockOnDelete = jest.fn();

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
      description: "Description 2",
      status: TaskStatus.IN_PROGRESS,
      dueDate: "2025-11-30T23:59:59.000Z",
      createdAt: "2025-10-17T11:00:00.000Z",
      updatedAt: "2025-10-17T11:00:00.000Z",
    },
    {
      id: "3",
      title: "Task 3",
      description: "Description 3",
      status: TaskStatus.COMPLETED,
      dueDate: "2025-10-15T23:59:59.000Z",
      createdAt: "2025-10-17T12:00:00.000Z",
      updatedAt: "2025-10-17T12:00:00.000Z",
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("Empty State", () => {
    test("displays empty state when no tasks", () => {
      render(
        <TaskList tasks={[]} onEdit={mockOnEdit} onDelete={mockOnDelete} />
      );

      expect(screen.getByText("No tasks")).toBeInTheDocument();
      expect(
        screen.getByText("Get started by creating a new task.")
      ).toBeInTheDocument();
    });
  });

  describe("Task Display", () => {
    test("renders all tasks", () => {
      render(
        <TaskList
          tasks={mockTasks}
          onEdit={mockOnEdit}
          onDelete={mockOnDelete}
        />
      );

      expect(screen.getByText("Task 1")).toBeInTheDocument();
      expect(screen.getByText("Task 2")).toBeInTheDocument();
      expect(screen.getByText("Task 3")).toBeInTheDocument();
    });

    test("displays correct task count", () => {
      render(
        <TaskList
          tasks={mockTasks}
          onEdit={mockOnEdit}
          onDelete={mockOnDelete}
        />
      );

      expect(screen.getByText("Showing 3 of 3 tasks")).toBeInTheDocument();
    });
  });

  describe("Filtering", () => {
    test("filters tasks by PENDING status", () => {
      render(
        <TaskList
          tasks={mockTasks}
          onEdit={mockOnEdit}
          onDelete={mockOnDelete}
        />
      );

      const filterSelect = screen.getByLabelText("Filter:");
      fireEvent.change(filterSelect, { target: { value: TaskStatus.PENDING } });

      expect(screen.getByText("Task 1")).toBeInTheDocument();
      expect(screen.queryByText("Task 2")).not.toBeInTheDocument();
      expect(screen.queryByText("Task 3")).not.toBeInTheDocument();
      expect(screen.getByText("Showing 1 of 3 tasks")).toBeInTheDocument();
    });

    test("filters tasks by IN_PROGRESS status", () => {
      render(
        <TaskList
          tasks={mockTasks}
          onEdit={mockOnEdit}
          onDelete={mockOnDelete}
        />
      );

      const filterSelect = screen.getByLabelText("Filter:");
      fireEvent.change(filterSelect, {
        target: { value: TaskStatus.IN_PROGRESS },
      });

      expect(screen.queryByText("Task 1")).not.toBeInTheDocument();
      expect(screen.getByText("Task 2")).toBeInTheDocument();
      expect(screen.queryByText("Task 3")).not.toBeInTheDocument();
    });

    test("filters tasks by COMPLETED status", () => {
      render(
        <TaskList
          tasks={mockTasks}
          onEdit={mockOnEdit}
          onDelete={mockOnDelete}
        />
      );

      const filterSelect = screen.getByLabelText("Filter:");
      fireEvent.change(filterSelect, {
        target: { value: TaskStatus.COMPLETED },
      });

      expect(screen.queryByText("Task 1")).not.toBeInTheDocument();
      expect(screen.queryByText("Task 2")).not.toBeInTheDocument();
      expect(screen.getByText("Task 3")).toBeInTheDocument();
    });

    test("shows all tasks when filter is set to ALL", () => {
      render(
        <TaskList
          tasks={mockTasks}
          onEdit={mockOnEdit}
          onDelete={mockOnDelete}
        />
      );

      const filterSelect = screen.getByLabelText("Filter:");

      fireEvent.change(filterSelect, { target: { value: TaskStatus.PENDING } });
      expect(screen.getByText("Showing 1 of 3 tasks")).toBeInTheDocument();

      fireEvent.change(filterSelect, { target: { value: "ALL" } });
      expect(screen.getByText("Showing 3 of 3 tasks")).toBeInTheDocument();
    });

    test("displays message when no tasks match filter", () => {
      const tasksWithoutCancelled = mockTasks.filter(
        (task) => task.status !== TaskStatus.CANCELLED
      );

      render(
        <TaskList
          tasks={tasksWithoutCancelled}
          onEdit={mockOnEdit}
          onDelete={mockOnDelete}
        />
      );

      const filterSelect = screen.getByLabelText("Filter:");
      fireEvent.change(filterSelect, {
        target: { value: TaskStatus.CANCELLED },
      });

      expect(
        screen.getByText("No tasks match the selected filter.")
      ).toBeInTheDocument();
    });
  });

  describe("Sorting", () => {
    test("sorts tasks by due date (default)", () => {
      render(
        <TaskList
          tasks={mockTasks}
          onEdit={mockOnEdit}
          onDelete={mockOnDelete}
        />
      );

      const taskElements = screen.getAllByRole("heading", { level: 3 });

      expect(taskElements[0]).toHaveTextContent("Task 3");
      expect(taskElements[1]).toHaveTextContent("Task 2");
      expect(taskElements[2]).toHaveTextContent("Task 1");
    });

    test("sorts tasks by created date when selected", () => {
      render(
        <TaskList
          tasks={mockTasks}
          onEdit={mockOnEdit}
          onDelete={mockOnDelete}
        />
      );

      const sortSelect = screen.getByLabelText("Sort by:");
      fireEvent.change(sortSelect, { target: { value: "createdAt" } });

      const taskElements = screen.getAllByRole("heading", { level: 3 });

      expect(taskElements[0]).toHaveTextContent("Task 3");
      expect(taskElements[1]).toHaveTextContent("Task 2");
      expect(taskElements[2]).toHaveTextContent("Task 1");
    });
  });

  describe("Combined Filtering and Sorting", () => {
    test("applies both filter and sort", () => {
      const multiplePendingTasks = [
        {
          ...mockTasks[0],
          status: TaskStatus.PENDING,
          dueDate: "2025-12-31T23:59:59.000Z",
        },
        {
          ...mockTasks[1],
          id: "4",
          title: "Task 4",
          status: TaskStatus.PENDING,
          dueDate: "2025-11-15T23:59:59.000Z",
        },
      ];

      render(
        <TaskList
          tasks={multiplePendingTasks}
          onEdit={mockOnEdit}
          onDelete={mockOnDelete}
        />
      );

      const filterSelect = screen.getByLabelText("Filter:");
      fireEvent.change(filterSelect, { target: { value: TaskStatus.PENDING } });

      const taskElements = screen.getAllByRole("heading", { level: 3 });

      expect(taskElements).toHaveLength(2);
      expect(taskElements[0]).toHaveTextContent("Task 4");
      expect(taskElements[1]).toHaveTextContent("Task 1");
    });
  });

  describe("Task Actions", () => {
    test("passes onEdit callback to TaskItem components", () => {
      render(
        <TaskList
          tasks={mockTasks}
          onEdit={mockOnEdit}
          onDelete={mockOnDelete}
        />
      );

      const editButtons = screen.getAllByText("Edit");
      fireEvent.click(editButtons[0]);

      expect(mockOnEdit).toHaveBeenCalledWith(mockTasks[2]);
    });

    test("passes onDelete callback to TaskItem components", () => {
      render(
        <TaskList
          tasks={mockTasks}
          onEdit={mockOnEdit}
          onDelete={mockOnDelete}
        />
      );

      const deleteButtons = screen.getAllByText("Delete");
      fireEvent.click(deleteButtons[0]);

      expect(screen.getByText(/are you sure/i)).toBeInTheDocument();
    });
  });
});
