import { render, screen } from "@testing-library/react";
import { StatusBadge } from "./StatusBadge";
import { TaskStatus } from "../types/task";

describe("StatusBadge Component", () => {
  test("renders PENDING status correctly", () => {
    render(<StatusBadge status={TaskStatus.PENDING} />);

    const badge = screen.getByText("Pending");
    expect(badge).toBeInTheDocument();
    expect(badge).toHaveClass("bg-gray-100", "text-gray-800");
  });

  test("renders IN_PROGRESS status correctly", () => {
    render(<StatusBadge status={TaskStatus.IN_PROGRESS} />);

    const badge = screen.getByText("In Progress");
    expect(badge).toBeInTheDocument();
    expect(badge).toHaveClass("bg-blue-100", "text-blue-800");
  });

  test("renders COMPLETED status correctly", () => {
    render(<StatusBadge status={TaskStatus.COMPLETED} />);

    const badge = screen.getByText("Completed");
    expect(badge).toBeInTheDocument();
    expect(badge).toHaveClass("bg-green-100", "text-green-800");
  });

  test("renders CANCELLED status correctly", () => {
    render(<StatusBadge status={TaskStatus.CANCELLED} />);

    const badge = screen.getByText("Cancelled");
    expect(badge).toBeInTheDocument();
    expect(badge).toHaveClass("bg-red-100", "text-red-800");
  });
});
