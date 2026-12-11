import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BookingSlotsTable } from "../BookingSlotsTable";
import type { VenueAvailabilityResponse } from "@/features/venue/types/venue.types";

describe("BookingSlotsTable", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders PAST and past-time AVAILABLE slots as disabled 'Đã qua giờ' buttons that cannot be selected", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    // 2026-12-22 10:00 Vietnam time (03:00Z)
    vi.setSystemTime(new Date("2026-12-22T03:00:00.000Z"));

    const user = userEvent.setup();
    const onToggleSlot = vi.fn();

    const venueAvailability: VenueAvailabilityResponse = {
      venueId: 1,
      venueName: "Sân Bách Khoa",
      date: "2026-12-22",
      pitches: [
        {
          pitchId: 1,
          pitchName: "Sân 7A",
          pitchType: "SAN_7",
          slots: [
            {
              timeSlotId: 1,
              slotNumber: 1,
              startTime: "06:00",
              endTime: "07:30",
              price: 300000,
              status: "PAST",
            },
            {
              timeSlotId: 2,
              slotNumber: 2,
              startTime: "07:30",
              endTime: "09:00",
              price: 350000,
              // Even if backend leaves status AVAILABLE, client Vietnam-time check locks it
              status: "AVAILABLE",
            },
            {
              timeSlotId: 3,
              slotNumber: 3,
              startTime: "16:00",
              endTime: "17:30",
              price: 550000,
              status: "AVAILABLE",
            },
          ],
        },
      ],
    };

    render(
      <BookingSlotsTable
        venueAvailability={venueAvailability}
        uniqueTimeRanges={[
          { startTime: "06:00", endTime: "07:30" },
          { startTime: "07:30", endTime: "09:00" },
          { startTime: "16:00", endTime: "17:30" },
        ]}
        selectedSlots={[]}
        onToggleSlot={onToggleSlot}
      />,
    );

    const pastButtons = screen.getAllByRole("button", { name: /Đã qua giờ/i });
    expect(pastButtons).toHaveLength(2);
    for (const btn of pastButtons) {
      expect(btn).toBeDisabled();
      await user.click(btn);
    }
    expect(onToggleSlot).not.toHaveBeenCalled();

    const availableBtn = screen.getByRole("button", { name: /Trống/i });
    expect(availableBtn).toBeEnabled();
    await user.click(availableBtn);
    expect(onToggleSlot).toHaveBeenCalledTimes(1);
    expect(onToggleSlot).toHaveBeenCalledWith(
      1,
      "Sân 7A",
      expect.objectContaining({ timeSlotId: 3, status: "AVAILABLE" }),
    );
  });
});
