import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { AuthProvider } from "@/features/auth/model/AuthProvider";
import apiClient from "@/shared/api/apiClient";
import { localMockAdapter, resetStaticDemoDatabase } from "@/shared/api/localMockAdapter";
import { saveTokenToStorage } from "@/shared/utils/tokenStorage";
import { CheckoutPage } from "../CheckoutPage";
import { ProfilePage } from "../ProfilePage";

function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
}

function seedClientAuth() {
  saveTokenToStorage("sb-local-2", {
    type: "Bearer",
    role: "CLIENT",
    email: "client@soccerbooker.vn",
    userId: 2,
    username: "Khách hàng Demo",
  });
}

describe("CheckoutPage and ProfilePage flows", () => {
  const originalAdapter = apiClient.defaults.adapter;

  beforeEach(() => {
    window.localStorage.clear();
    resetStaticDemoDatabase();
    apiClient.defaults.adapter = localMockAdapter;
    window.scrollTo = vi.fn();
    seedClientAuth();
  });

  afterAll(() => {
    apiClient.defaults.adapter = originalAdapter;
  });

  describe("CheckoutPage", () => {
    it("shows empty state when no bookingData is provided in router state", () => {
      render(
        <MemoryRouter initialEntries={["/checkout"]}>
          <Routes>
            <Route path="/checkout" element={<CheckoutPage />} />
          </Routes>
        </MemoryRouter>,
      );

      expect(
        screen.getByText("Không tìm thấy thông tin giữ chỗ đặt sân"),
      ).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /Quay lại chọn sân/i }),
      ).toBeInTheDocument();
    });

    it("renders pending deposit details, countdown timer, and submits deposit report", async () => {
      const user = userEvent.setup();
      const fourHoursFromNow = new Date(Date.now() + 4 * 3600 * 1000).toISOString();

      render(
        <MemoryRouter
          initialEntries={[
            {
              pathname: "/checkout",
              state: {
                bookingData: {
                  bookingId: "2",
                  bookingCode: "SB-DEMO-0002",
                  venueName: "Sân Bóng Thành Phát",
                  pitchName: "Sân 7 Thành Phát 01",
                  bookingDate: "2026-12-22",
                  startTime: "19:00",
                  endTime: "20:30",
                  totalPrice: 750000,
                  depositAmount: 300000,
                  expiresAt: fourHoursFromNow,
                  bankName: "MB Bank",
                  accountNumber: "0389999888",
                  accountHolder: "CHU SAN DEMO SOCCER BOOKER",
                  transferInstruction: "COC SB-DEMO-0002",
                },
              },
            },
          ]}
        >
          <Routes>
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/profile" element={<div data-testid="profile-route">Profile Page</div>} />
          </Routes>
        </MemoryRouter>,
      );

      expect(screen.getByText(/Chuyển Khoản Đặt Cọc Giữ Sân/i)).toBeInTheDocument();
      expect(screen.getByText(/Mã đơn: SB-DEMO-0002/i)).toBeInTheDocument();
      expect(screen.getByText(/Đang giữ chỗ 4 giờ • Còn lại:/i)).toBeInTheDocument();
      expect(screen.getByText("0389999888")).toBeInTheDocument();
      expect(screen.getByText("COC SB-DEMO-0002")).toBeInTheDocument();

      const noteInput = screen.getByPlaceholderText(/VD: Đã chuyển khoản/i);
      await user.type(noteInput, "FT2633100123");

      const submitBtn = screen.getByRole("button", {
        name: /Xác nhận đã chuyển khoản cọc/i,
      });
      await user.click(submitBtn);

      await waitFor(() => {
        expect(screen.getByTestId("profile-route")).toBeInTheDocument();
      });
    });
  });

  describe("ProfilePage", () => {
    it("displays user profile and updates username & phone number", async () => {
      const user = userEvent.setup();
      const queryClient = createTestQueryClient();

      render(
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <MemoryRouter initialEntries={["/profile"]}>
              <Routes>
                <Route path="/profile" element={<ProfilePage />} />
              </Routes>
            </MemoryRouter>
          </AuthProvider>
        </QueryClientProvider>,
      );

      await waitFor(() => {
        expect(screen.getByRole("heading", { name: "Hồ sơ cá nhân" })).toBeInTheDocument();
      });
      expect(screen.getByText("0987654321")).toBeInTheDocument();

      await user.click(screen.getByRole("button", { name: /Chỉnh sửa thông tin/i }));

      const nameInput = screen.getByDisplayValue("Khách hàng Demo 1");
      const phoneInput = screen.getByDisplayValue("0987654321");

      await user.clear(nameInput);
      await user.type(nameInput, "Nguyễn Văn Test");
      await user.clear(phoneInput);
      await user.type(phoneInput, "0911222333");

      await user.click(screen.getByRole("button", { name: /Lưu thay đổi/i }));

      await waitFor(() => {
        expect(screen.getAllByText("Nguyễn Văn Test").length).toBeGreaterThanOrEqual(1);
      });
      expect(screen.getByText("0911222333")).toBeInTheDocument();
    });

    it("displays booking history and cancels a waiting-for-deposit booking", async () => {
      const user = userEvent.setup();
      const queryClient = createTestQueryClient();

      render(
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <MemoryRouter
              initialEntries={[{ pathname: "/profile", state: { tab: "history" } }]}
            >
              <Routes>
                <Route path="/profile" element={<ProfilePage />} />
              </Routes>
            </MemoryRouter>
          </AuthProvider>
        </QueryClientProvider>,
      );

      await waitFor(() => {
        expect(screen.getByText("Sân 7 Thành Phát 01")).toBeInTheDocument();
      });
      expect(screen.getByText("Chờ cọc (Giữ 4h)")).toBeInTheDocument();

      const cancelBtn = screen.getByRole("button", { name: /Hủy đặt sân/i });
      await user.click(cancelBtn);

      await waitFor(() => {
        expect(screen.getByText("Đã hủy", { selector: "span" })).toBeInTheDocument();
      });
      expect(
        screen.queryByRole("button", { name: /Hủy đặt sân/i }),
      ).not.toBeInTheDocument();
    });
  });
});
