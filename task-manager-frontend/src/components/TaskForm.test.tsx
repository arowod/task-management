import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TaskForm } from "./TaskForm";
import { TaskStatus } from "../types/task";

describe("TaskForm Component", () => {
  const mockOnSubmit = jest.fn();
  const mockOnCancel = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("Create Mode", () => {
    test("renders form with empty fields", () => {
      render(<TaskForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      expect(screen.getByLabelText(/title/i)).toHaveValue("");
      expect(screen.getByLabelText(/description/i)).toHaveValue("");
      expect(screen.getByLabelText(/status/i)).toHaveValue(TaskStatus.PENDING);
      expect(screen.getByLabelText(/due date/i)).toHaveValue("");
    });

    test("renders Create Task button in create mode", () => {
      render(<TaskForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      expect(screen.getByText("Create Task")).toBeInTheDocument();
    });

    test("shows validation error when title is empty", async () => {
      render(<TaskForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      const submitButton = screen.getByText("Create Task");
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText("Title is required")).toBeInTheDocument();
      });

      expect(mockOnSubmit).not.toHaveBeenCalled();
    });

    test("shows validation error when due date is missing", async () => {
      render(<TaskForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      const titleInput = screen.getByLabelText(/title/i);
      await userEvent.type(titleInput, "Test Task");

      const submitButton = screen.getByText("Create Task");
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText("Due date is required")).toBeInTheDocument();
      });

      expect(mockOnSubmit).not.toHaveBeenCalled();
    });

    test("shows validation error when title exceeds 200 characters", async () => {
      render(<TaskForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      const longTitle = "a".repeat(201);
      const titleInput = screen.getByLabelText(/title/i);
      await userEvent.type(titleInput, longTitle);

      const submitButton = screen.getByText("Create Task");
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(
          screen.getByText(/must not exceed 200 characters/i)
        ).toBeInTheDocument();
      });
    });

    test("shows validation error when description exceeds 1000 characters", async () => {
      render(<TaskForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      const longDescription = "a".repeat(1001);
      const descriptionInput = screen.getByLabelText(
        /description/i
      ) as HTMLTextAreaElement;

      fireEvent.change(descriptionInput, {
        target: { value: longDescription },
      });

      const submitButton = screen.getByText("Create Task");
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(
          screen.getByText(/description must not exceed 1000 characters/i)
        ).toBeInTheDocument();
      });
    });

    test("submits form with valid data", async () => {
      mockOnSubmit.mockResolvedValue(undefined);
      render(<TaskForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      const titleInput = screen.getByLabelText(/title/i) as HTMLInputElement;
      const descriptionInput = screen.getByLabelText(
        /description/i
      ) as HTMLTextAreaElement;
      const statusSelect = screen.getByLabelText(
        /status/i
      ) as HTMLSelectElement;
      const dueDateInput = screen.getByLabelText(
        /due date/i
      ) as HTMLInputElement;

      fireEvent.change(titleInput, { target: { value: "Test Task" } });
      fireEvent.change(descriptionInput, {
        target: { value: "Test Description" },
      });
      fireEvent.change(statusSelect, {
        target: { value: TaskStatus.IN_PROGRESS },
      });
      fireEvent.change(dueDateInput, { target: { value: "2025-12-31T23:59" } });

      const submitButton = screen.getByText("Create Task");
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalledWith({
          title: "Test Task",
          description: "Test Description",
          status: TaskStatus.IN_PROGRESS,
          dueDate: expect.any(String),
        });
      });
    });

    test("calls onCancel when Cancel button is clicked", () => {
      render(<TaskForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      const cancelButton = screen.getByText("Cancel");
      fireEvent.click(cancelButton);

      expect(mockOnCancel).toHaveBeenCalledTimes(1);
    });
  });

  describe("Edit Mode", () => {
    const existingTask = {
      id: "1",
      title: "Existing Task",
      description: "Existing Description",
      status: TaskStatus.IN_PROGRESS,
      dueDate: "2025-12-31T23:59:59.000Z",
      createdAt: "2025-10-17T10:00:00.000Z",
      updatedAt: "2025-10-17T10:00:00.000Z",
    };

    test("renders form with existing task data", () => {
      render(
        <TaskForm
          task={existingTask}
          onSubmit={mockOnSubmit}
          onCancel={mockOnCancel}
        />
      );

      expect(screen.getByLabelText(/title/i)).toHaveValue("Existing Task");
      expect(screen.getByLabelText(/description/i)).toHaveValue(
        "Existing Description"
      );
      expect(screen.getByLabelText(/status/i)).toHaveValue(
        TaskStatus.IN_PROGRESS
      );
    });

    test("renders Update Task button in edit mode", () => {
      render(
        <TaskForm
          task={existingTask}
          onSubmit={mockOnSubmit}
          onCancel={mockOnCancel}
        />
      );

      expect(screen.getByText("Update Task")).toBeInTheDocument();
      expect(screen.queryByText("Create Task")).not.toBeInTheDocument();
    });

    test("submits updated data", async () => {
      mockOnSubmit.mockResolvedValue(undefined);
      render(
        <TaskForm
          task={existingTask}
          onSubmit={mockOnSubmit}
          onCancel={mockOnCancel}
        />
      );

      const titleInput = screen.getByLabelText(/title/i) as HTMLInputElement;

      fireEvent.change(titleInput, { target: { value: "Updated Task" } });

      const submitButton = screen.getByText("Update Task");
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalledWith(
          expect.objectContaining({
            title: "Updated Task",
          })
        );
      });
    });
  });

  describe("Form Interaction", () => {
    test("clears validation error when user types in field", async () => {
      render(<TaskForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      const submitButton = screen.getByText("Create Task");
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText("Title is required")).toBeInTheDocument();
      });

      const titleInput = screen.getByLabelText(/title/i) as HTMLInputElement;
      fireEvent.change(titleInput, { target: { value: "T" } });

      await waitFor(() => {
        expect(screen.queryByText("Title is required")).not.toBeInTheDocument();
      });
    });

    test("disables buttons while submitting", async () => {
      mockOnSubmit.mockImplementation(() => new Promise(() => {}));
      render(<TaskForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      const titleInput = screen.getByLabelText(/title/i) as HTMLInputElement;
      const dueDateInput = screen.getByLabelText(
        /due date/i
      ) as HTMLInputElement;

      fireEvent.change(titleInput, { target: { value: "Test Task" } });
      fireEvent.change(dueDateInput, { target: { value: "2025-12-31T23:59" } });

      const submitButton = screen.getByText("Create Task");
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(submitButton).toBeDisabled();
        expect(screen.getByText("Cancel")).toBeDisabled();
      });
    });
  });
});
