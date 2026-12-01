import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import { Modal } from "@/components/ui/Modal";

function ModalHarness({ preventClose = false }: { preventClose?: boolean }) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <button type="button" onClick={() => setOpen(true)}>
        Open dialog
      </button>
      <Modal
        isOpen={open}
        onClose={() => setOpen(false)}
        preventClose={preventClose}
        title="Sample Dialog"
      >
        <input aria-label="First field" />
        <button type="button" onClick={() => setOpen(false)}>
          Confirm
        </button>
      </Modal>
    </div>
  );
}

describe("Modal accessibility", () => {
  it("traps focus inside the dialog and restores focus to trigger on close", async () => {
    const user = userEvent.setup();
    render(<ModalHarness />);

    const trigger = screen.getByRole("button", { name: "Open dialog" });
    await user.click(trigger);

    const closeBtn = screen.getByRole("button", { name: "Close modal" });
    const firstField = screen.getByLabelText("First field");
    const confirmBtn = screen.getByRole("button", { name: "Confirm" });

    await waitFor(() => {
      expect(closeBtn).toHaveFocus();
    });

    await user.tab();
    expect(firstField).toHaveFocus();

    await user.tab();
    expect(confirmBtn).toHaveFocus();

    // Wraps from last focusable back to first
    await user.tab();
    expect(closeBtn).toHaveFocus();

    // Shift+Tab wraps backwards from first to last
    await user.tab({ shift: true });
    expect(confirmBtn).toHaveFocus();

    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      expect(trigger).toHaveFocus();
    });
  });

  it("ignores Escape when preventClose is true", async () => {
    const user = userEvent.setup();
    render(<ModalHarness preventClose />);

    await user.click(screen.getByRole("button", { name: "Open dialog" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });
});
