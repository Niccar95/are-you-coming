import { afterEach, describe, it, expect, vi } from "vitest";
import {
  render,
  fireEvent,
  waitFor,
  screen,
  cleanup,
} from "@testing-library/react";
import DeleteButton from "./DeleteButton";

afterEach(() => {
  cleanup();
});

describe("DeleteButton", () => {
  it("opens the confirmation modal when clicked", () => {
    const onDelete = vi.fn();

    render(
      <DeleteButton
        onDelete={onDelete}
        title="Delete Event"
        message="Are you sure you want to delete this event?"
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Delete Event" }));

    expect(
      screen.getByText("Are you sure you want to delete this event?"),
    ).toBeInTheDocument();
    expect(onDelete).not.toHaveBeenCalled();
  });

  it("closes the modal when Cancel is clicked", () => {
    const onDelete = vi.fn();

    render(
      <DeleteButton
        onDelete={onDelete}
        title="Delete Event"
        message="Are you sure you want to delete this event?"
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Delete Event" }));
    fireEvent.click(screen.getByRole("button", { name: /cancel/i }));

    expect(
      screen.queryByText("Are you sure you want to delete this event?"),
    ).not.toBeInTheDocument();
    expect(onDelete).not.toHaveBeenCalled();
  });

  it("calls onDelete when deletion is confirmed", async () => {
    const onDelete = vi.fn().mockResolvedValue(undefined);

    render(
      <DeleteButton
        onDelete={onDelete}
        title="Delete Event"
        message="Are you sure you want to delete this event?"
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Delete Event" }));
    fireEvent.click(screen.getByRole("button", { name: /^delete$/i }));

    await waitFor(() => {
      expect(onDelete).toHaveBeenCalledTimes(1);
    });
  });
});
