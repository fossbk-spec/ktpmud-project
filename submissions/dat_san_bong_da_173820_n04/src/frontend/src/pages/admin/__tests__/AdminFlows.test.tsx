import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { useVenueContext } from "@/features/venue/hooks/useVenueContext";
import { VenueProvider } from "@/features/venue/model/VenueProvider";
import apiClient from "@/shared/api/apiClient";
import { localMockAdapter, resetStaticDemoDatabase } from "@/shared/api/localMockAdapter";
import { saveTokenToStorage } from "@/shared/utils/tokenStorage";
import { AdminDashboardPage } from "../AdminDashboardPage";
import { FieldSchedulePage } from "../FieldSchedulePage";
import { OrdersPage } from "../OrdersPage";

function seedOwnerAuth() {
  saveTokenToStorage("sb-local-1", {
    type: "Bearer",
    role: "PITCH_OWNER",
    email: "owner@soccerbooker.vn",
    userId: 1,
    username: "Chủ sân Demo Bách Khoa",
  });
}

function VenueSwitcherToolbar() {
  const { facilities, selectedVenueId, setSelectedVenueId } = useVenueContext();
  return (
    <select
      aria-label="Chọn cụm sân"
      value={selectedVenueId}
      onChange={(e) => setSelectedVenueId(e.target.value)}
    >
      <option value="all">Tất cả cụm sân</option>
      {facilities.map((f) => (
        <option key={f.id} value={f.id}>
          {f.name}
        </option>
      ))}
    </select>
  );
}

describe("Admin OrdersPage and FieldSchedulePage flows", () => {
  const originalAdapter = apiClient.defaults.adapter;

  beforeEach(() => {
    window.localStorage.clear();
    resetStaticDemoDatabase();
    apiClient.defaults.adapter = localMockAdapter;
    seedOwnerAuth();
  });

  afterAll(() => {
    apiClient.defaults.adapter = originalAdapter;
  });

  describe("OrdersPage", () => {
    it("renders orders table, confirms waiting deposit order, and settles confirmed order", async () => {
      const user = userEvent.setup();

      render(
        <VenueProvider>
          <VenueSwitcherToolbar />
          <OrdersPage />
        </VenueProvider>,
      );

      // Initially VenueProvider auto-selects venue 1 (Bách Khoa)
      await waitFor(() => {
        expect(screen.getByText(/SB-DEMO-0001/)).toBeInTheDocument();
      });

      // Switch to all facilities so SB-DEMO-0002 (WAITING_FOR_DEPOSIT) is visible too
      const facilitySelect = screen.getByLabelText("Chọn cụm sân");
      await user.selectOptions(facilitySelect, "all");

      await waitFor(() => {
        expect(screen.getByText(/SB-DEMO-0002/)).toBeInTheDocument();
      });
      expect(screen.getByText("Chờ cọc (Giữ 4h)")).toBeInTheDocument();

      // Confirm deposit for SB-DEMO-0002
      const confirmBtn = screen.getByRole("button", { name: /Xác nhận đơn/i });
      await user.click(confirmBtn);

      await waitFor(() => {
        expect(
          screen.queryByRole("button", { name: /Xác nhận đơn/i }),
        ).not.toBeInTheDocument();
      });
      expect(screen.getAllByText("Đã xác nhận cọc").length).toBeGreaterThanOrEqual(2);

      // Settle invoice for a confirmed order
      const settleBtns = screen.getAllByRole("button", { name: /Chốt hoá đơn/i });
      await user.click(settleBtns[0]);

      await waitFor(() => {
        expect(
          screen.getByRole("button", { name: /Thanh toán & Hoàn thành/i }),
        ).toBeInTheDocument();
      });

      await user.click(
        screen.getByRole("button", { name: /Thanh toán & Hoàn thành/i }),
      );

      await waitFor(() => {
        expect(
          screen.getByText(/Chốt hóa đơn thành công/i),
        ).toBeInTheDocument();
      });

      // Wait for modal auto-close (1500ms) and table refresh
      await waitFor(
        () => {
          expect(screen.getAllByText("Hoàn thành").length).toBeGreaterThanOrEqual(2);
        },
        { timeout: 3000 },
      );
    });

    it("shows client deposit notes in OrdersPage and renders separate revenue panels in AdminDashboardPage", async () => {
      const user = userEvent.setup();

      render(
        <VenueProvider>
          <VenueSwitcherToolbar />
          <OrdersPage />
          <AdminDashboardPage />
        </VenueProvider>,
      );

      await waitFor(() => {
        expect(screen.getByText(/SB-DEMO-0001/)).toBeInTheDocument();
      });
      expect(
        screen.getByText(/Ghi chú: Đã chuyển khoản cọc qua Vietcombank/i),
      ).toBeInTheDocument();

      // Switch to all facilities to verify SB-DEMO-0002 deposit note too
      const facilitySelect = screen.getByLabelText("Chọn cụm sân");
      await user.selectOptions(facilitySelect, "all");

      await waitFor(() => {
        expect(
          screen.getByText(/Ghi chú: Đã chuyển khoản giữ ca 19:00/i),
        ).toBeInTheDocument();
      });

      expect(screen.getByText("Doanh thu tiền sân")).toBeInTheDocument();
      expect(screen.getByText("Doanh thu dịch vụ đi kèm")).toBeInTheDocument();
      expect(screen.getByText("Thống kê doanh thu theo dịch vụ")).toBeInTheDocument();
      expect(screen.getByText("Tổng doanh thu khu sân qua các tháng")).toBeInTheDocument();
    });
  });

  describe("FieldSchedulePage", () => {
    it("renders schedule grid for 6 time slots, switches date and switches facility", async () => {
      const user = userEvent.setup();
      const getSpy = vi.spyOn(apiClient, "get");

      const { container } = render(
        <VenueProvider>
          <VenueSwitcherToolbar />
          <FieldSchedulePage />
        </VenueProvider>,
      );

      // Facility 1 (Cụm Sân Bóng Đá Bách Khoa) auto-selected
      await waitFor(() => {
        expect(
          screen.getByText(/Đang hiển thị lịch của Cụm Sân Bóng Đá Bách Khoa/i),
        ).toBeInTheDocument();
      });
      expect(screen.getByText("Sân 7A - Cỏ FIFA")).toBeInTheDocument();
      expect(screen.getByText("Sân 5A - Mini")).toBeInTheDocument();
      expect(screen.getByText("06:00 - 07:30")).toBeInTheDocument();
      expect(screen.getByText("20:30 - 22:00")).toBeInTheDocument();

      // Switch date
      const dateInput = container.querySelector('input[type="date"]') as HTMLInputElement;
      expect(dateInput).not.toBeNull();
      fireEvent.change(dateInput, { target: { value: "2026-12-28" } });

      await waitFor(() => {
        expect(getSpy).toHaveBeenCalledWith(
          "/admin/bookings/schedules",
          expect.objectContaining({
            params: expect.objectContaining({ date: "2026-12-28" }),
          }),
        );
      });

      // Switch facility to Sân Bóng Thành Phát (id = "3")
      const facilitySelect = screen.getByLabelText("Chọn cụm sân");
      await user.selectOptions(facilitySelect, "3");

      await waitFor(() => {
        expect(
          screen.getByText(/Đang hiển thị lịch của Sân Bóng Thành Phát/i),
        ).toBeInTheDocument();
      });
      await waitFor(() => {
        expect(screen.getByText("Sân 7 Thành Phát 01")).toBeInTheDocument();
        expect(screen.getByText("Sân 7 Thành Phát 02")).toBeInTheDocument();
      });

      getSpy.mockRestore();
    });
  });
});
