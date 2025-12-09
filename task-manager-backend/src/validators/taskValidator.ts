import { CreateTaskDTO, TaskStatus } from "../types";

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}

export const validateCreateTask = (data: any): CreateTaskDTO => {
  const errors: string[] = [];

  if (
    !data.title ||
    typeof data.title !== "string" ||
    data.title.trim().length === 0
  ) {
    errors.push("Title is required and must be a non-empty string");
  }

  if (data.title && data.title.length > 200) {
    errors.push("Title must not exceed 200 characters");
  }

  if (data.description !== undefined && data.description !== null) {
    if (typeof data.description !== "string") {
      errors.push("Description must be a string");
    } else if (data.description.length > 1000) {
      errors.push("Description must not exceed 1000 characters");
    }
  }

  if (!data.dueDate) {
    errors.push("Due date is required");
  } else {
    const dueDate = new Date(data.dueDate);
    if (isNaN(dueDate.getTime())) {
      errors.push("Due date must be a valid date");
    }
  }

  if (data.status && !Object.values(TaskStatus).includes(data.status)) {
    errors.push(
      `Status must be one of: ${Object.values(TaskStatus).join(", ")}`
    );
  }

  if (errors.length > 0) {
    throw new ValidationError(errors.join("; "));
  }

  return {
    title: data.title.trim(),
    description: data.description?.trim() || undefined,
    status: data.status || TaskStatus.PENDING,
    dueDate: new Date(data.dueDate),
  };
};