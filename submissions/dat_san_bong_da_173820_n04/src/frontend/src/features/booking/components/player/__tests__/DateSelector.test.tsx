import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DateSelector } from "../DateSelector";

describe("DateSelector", () => {
  it("renders all 7 Vietnamese weekday headers including Sunday (CN) and allows selecting Sunday", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    // 2026-12-01 is Tuesday; Dec 2026 has Sundays on 6, 13, 20, 27
    const selectedDate = new Date(2026, 11, 1);

    render(
      <DateSelector
        selectedDate={selectedDate}
        onChange={onChange}
        minDate={new Date(2026, 11, 1)}
      />,
    );

    for (const label of ["T2", "T3", "T4", "T5", "T6", "T7", "CN"]) {
      expect(screen.getByText(label)).toBeInTheDocument();
    }

    const sundayBtn = screen.getByRole("button", { name: /^6 tháng 12/i });
    await user.click(sundayBtn);

    expect(onChange).toHaveBeenCalledTimes(1);
    const picked = onChange.mock.calls[0][0] as Date;
    expect(picked.getDay()).toBe(0);
    expect(picked.getDate()).toBe(6);
  });
});
