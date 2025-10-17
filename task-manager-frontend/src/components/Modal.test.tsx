import { render, screen, fireEvent } from "@testing-library/react";
import { Modal } from "./Modal";

describe("Modal Component", () => {
  const mockOnClose = jest.fn();
  const title = "Test Modal";
  const children = <div>Modal Content</div>;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("does not render when isOpen is false", () => {
    render(
      <Modal isOpen={false} onClose={mockOnClose} title={title}>
        {children}
      </Modal>
    );

    expect(screen.queryByText(title)).not.toBeInTheDocument();
    expect(screen.queryByText("Modal Content")).not.toBeInTheDocument();
  });

  test("renders when isOpen is true", () => {
    render(
      <Modal isOpen={true} onClose={mockOnClose} title={title}>
        {children}
      </Modal>
    );

    expect(screen.getByText(title)).toBeInTheDocument();
    expect(screen.getByText("Modal Content")).toBeInTheDocument();
  });

  test("calls onClose when backdrop is clicked", () => {
    render(
      <Modal isOpen={true} onClose={mockOnClose} title={title}>
        {children}
      </Modal>
    );

    const backdrop = document.querySelector(".bg-black.bg-opacity-50");
    expect(backdrop).toBeInTheDocument();

    if (backdrop) {
      fireEvent.click(backdrop);
    }

    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  test("calls onClose when close button is clicked", () => {
    render(
      <Modal isOpen={true} onClose={mockOnClose} title={title}>
        {children}
      </Modal>
    );

    const closeButton = screen.getByLabelText("Close modal");
    fireEvent.click(closeButton);

    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  test("displays custom title", () => {
    const customTitle = "Custom Modal Title";

    render(
      <Modal isOpen={true} onClose={mockOnClose} title={customTitle}>
        {children}
      </Modal>
    );

    expect(screen.getByText(customTitle)).toBeInTheDocument();
  });
});
