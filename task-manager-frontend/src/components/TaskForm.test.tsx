import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TaskForm } from "./TaskForm";
import { TaskStatus } from "../types/task";

describe("TaskForm Component", () => {
  const mockOnSubmit = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("Render Tests", () => {
    test("renders form with empty fields", () => {
      render(<TaskForm onSubmit={mockOnSubmit} isSubmitting={false} />);

      expect(screen.getByLabelText(/title/i)).toHaveValue("");
      expect(screen.getByLabelText(/description/i)).toHaveValue("");
      expect(screen.getByLabelText(/status/i)).toHaveValue(TaskStatus.PENDING);
      expect(screen.getByLabelText(/due date/i)).toHaveValue("");
    });

    test("renders Create Task button", () => {
      render(<TaskForm onSubmit={mockOnSubmit} isSubmitting={false} />);

      expect(screen.getByRole("button", { name: /create task/i })).toBeInTheDocument();
    });

    test("displays character counts", () => {
      render(<TaskForm onSubmit={mockOnSubmit} isSubmitting={false} />);

      expect(screen.getByText("0/200 characters")).toBeInTheDocument();
      expect(screen.getByText("0/1000 characters")).toBeInTheDocument();
    });
  });

  describe("Validation Tests", () => {
    test("shows validation error when title is empty", async () => {
      render(<TaskForm onSubmit={mockOnSubmit} isSubmitting={false} />);

      const submitButton = screen.getByRole("button", { name: /create task/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText("Title is required")).toBeInTheDocument();
      });

      expect(mockOnSubmit).not.toHaveBeenCalled();
    });

    test("shows validation error when due date is missing", async () => {
      render(<TaskForm onSubmit={mockOnSubmit} isSubmitting={false} />);

      const titleInput = screen.getByLabelText(/title/i);
      await userEvent.type(titleInput, "Test Task");

      const submitButton = screen.getByRole("button", { name: /create task/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText("Due date is required")).toBeInTheDocument();
      });

      expect(mockOnSubmit).not.toHaveBeenCalled();
    });

    test("shows validation error when title exceeds 200 characters", async () => {
      render(<TaskForm onSubmit={mockOnSubmit} isSubmitting={false} />);

      const longTitle = "a".repeat(201);
      const titleInput = screen.getByLabelText(/title/i);
      
      fireEvent.change(titleInput, { target: { value: longTitle } });

      const submitButton = screen.getByRole("button", { name: /create task/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(
          screen.getByText(/must not exceed 200 characters/i)
        ).toBeInTheDocument();
      });
    });

    test("shows validation error when description exceeds 1000 characters", async () => {
      render(<TaskForm onSubmit={mockOnSubmit} isSubmitting={false} />);

      const longDescription = "a".repeat(1001);
      const descriptionInput = screen.getByLabelText(/description/i) as HTMLTextAreaElement;

      fireEvent.change(descriptionInput, {
        target: { value: longDescription },
      });

      const submitButton = screen.getByRole("button", { name: /create task/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(
          screen.getByText(/description must not exceed 1000 characters/i)
        ).toBeInTheDocument();
      });
    });

    test("clears validation error when user types in field", async () => {
      render(<TaskForm onSubmit={mockOnSubmit} isSubmitting={false} />);

      const submitButton = screen.getByRole("button", { name: /create task/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText("Title is required")).toBeInTheDocument();
      });

      const titleInput = screen.getByLabelText(/title/i) as HTMLInputElement;
      fireEvent.change(titleInput, { target: { value: "Test" } });

      await waitFor(() => {
        expect(screen.queryByText("Title is required")).not.toBeInTheDocument();
      });
    });
  });

  describe("Form Submission", () => {
    test("submits form with valid data", async () => {
      mockOnSubmit.mockResolvedValue(undefined);
      render(<TaskForm onSubmit={mockOnSubmit} isSubmitting={false} />);

      const titleInput = screen.getByLabelText(/title/i) as HTMLInputElement;
      const descriptionInput = screen.getByLabelText(/description/i) as HTMLTextAreaElement;
      const statusSelect = screen.getByLabelText(/status/i) as HTMLSelectElement;
      const dueDateInput = screen.getByLabelText(/due date/i) as HTMLInputElement;

      fireEvent.change(titleInput, { target: { value: "Test Task" } });
      fireEvent.change(descriptionInput, { target: { value: "Test Description" } });
      fireEvent.change(statusSelect, { target: { value: TaskStatus.IN_PROGRESS } });
      fireEvent.change(dueDateInput, { target: { value: "2025-12-31T23:59" } });

      const submitButton = screen.getByRole("button", { name: /create task/i });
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

    test("submits form without optional description", async () => {
      mockOnSubmit.mockResolvedValue(undefined);
      render(<TaskForm onSubmit={mockOnSubmit} isSubmitting={false} />);

      const titleInput = screen.getByLabelText(/title/i);
      const dueDateInput = screen.getByLabelText(/due date/i);

      fireEvent.change(titleInput, { target: { value: "Task Without Description" } });
      fireEvent.change(dueDateInput, { target: { value: "2025-12-31T23:59" } });

      const submitButton = screen.getByRole("button", { name: /create task/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalledWith({
          title: "Task Without Description",
          description: undefined,
          status: TaskStatus.PENDING,
          dueDate: expect.any(String),
        });
      });
    });

    test("trims whitespace from title and description", async () => {
      mockOnSubmit.mockResolvedValue(undefined);
      render(<TaskForm onSubmit={mockOnSubmit} isSubmitting={false} />);

      const titleInput = screen.getByLabelText(/title/i);
      const descriptionInput = screen.getByLabelText(/description/i);
      const dueDateInput = screen.getByLabelText(/due date/i);

      fireEvent.change(titleInput, { target: { value: "  Trimmed Title  " } });
      fireEvent.change(descriptionInput, { target: { value: "  Trimmed Description  " } });
      fireEvent.change(dueDateInput, { target: { value: "2025-12-31T23:59" } });

      const submitButton = screen.getByRole("button", { name: /create task/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalledWith({
          title: "Trimmed Title",
          description: "Trimmed Description",
          status: TaskStatus.PENDING,
          dueDate: expect.any(String),
        });
      });
    });

    test("resets form after successful submission", async () => {
      mockOnSubmit.mockResolvedValue(undefined);
      render(<TaskForm onSubmit={mockOnSubmit} isSubmitting={false} />);

      const titleInput = screen.getByLabelText(/title/i) as HTMLInputElement;
      const descriptionInput = screen.getByLabelText(/description/i) as HTMLTextAreaElement;
      const dueDateInput = screen.getByLabelText(/due date/i) as HTMLInputElement;

      fireEvent.change(titleInput, { target: { value: "Test Task" } });
      fireEvent.change(descriptionInput, { target: { value: "Test Description" } });
      fireEvent.change(dueDateInput, { target: { value: "2025-12-31T23:59" } });

      const submitButton = screen.getByRole("button", { name: /create task/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalled();
      });

      // Check form is reset
      expect(titleInput.value).toBe("");
      expect(descriptionInput.value).toBe("");
      expect(dueDateInput.value).toBe("");
    });
  });

  describe("Loading State", () => {
    test("disables form fields when submitting", () => {
      render(<TaskForm onSubmit={mockOnSubmit} isSubmitting={true} />);

      expect(screen.getByLabelText(/title/i)).toBeDisabled();
      expect(screen.getByLabelText(/description/i)).toBeDisabled();
      expect(screen.getByLabelText(/status/i)).toBeDisabled();
      expect(screen.getByLabelText(/due date/i)).toBeDisabled();
    });

    test("disables submit button when submitting", () => {
      render(<TaskForm onSubmit={mockOnSubmit} isSubmitting={true} />);

      const submitButton = screen.getByRole("button", { name: /creating task/i });
      expect(submitButton).toBeDisabled();
    });

    test("shows 'Creating Task...' text when submitting", () => {
      render(<TaskForm onSubmit={mockOnSubmit} isSubmitting={true} />);

      expect(screen.getByText("Creating Task...")).toBeInTheDocument();
    });

    test("shows 'Create Task' text when not submitting", () => {
      render(<TaskForm onSubmit={mockOnSubmit} isSubmitting={false} />);

      expect(screen.getByText("Create Task")).toBeInTheDocument();
    });
  });

  describe("Character Counter", () => {
    test("updates title character count", () => {
      render(<TaskForm onSubmit={mockOnSubmit} isSubmitting={false} />);

      const titleInput = screen.getByLabelText(/title/i);
      fireEvent.change(titleInput, { target: { value: "Hello" } });

      expect(screen.getByText("5/200 characters")).toBeInTheDocument();
    });

    test("updates description character count", () => {
      render(<TaskForm onSubmit={mockOnSubmit} isSubmitting={false} />);

      const descriptionInput = screen.getByLabelText(/description/i);
      fireEvent.change(descriptionInput, { target: { value: "Hello World" } });

      expect(screen.getByText("11/1000 characters")).toBeInTheDocument();
    });
  });
});