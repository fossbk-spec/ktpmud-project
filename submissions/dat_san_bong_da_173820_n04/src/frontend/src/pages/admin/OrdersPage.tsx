import { useState, type FormEvent } from "react";
import { Loader2, Printer, X, AlertTriangle, Receipt } from "lucide-react";

import { ALL_FACILITIES_ID } from "../../features/venue/model/VenueContext";
import {
  OrderManagementTable,
  useOrderManagement,
} from "../../features/booking";
import {
  fetchBookingDetail,
  updateOrderStatusApi,
  type AdminBookingDetailResponse,
  type AdminBookingSummaryResponse,
} from "../../features/booking/api/bookingApi";
import { formatCompactPrice } from "../../features/booking/utils/booking.utils";
import { SettleInvoiceModal } from "../../features/booking/components/admin/SettleInvoiceModal";
import { getApiErrorMessage } from "../../shared/utils/apiError";

export function OrdersPage() {
  const {
    visibleOrders,
    handleConfirmDeposit,
    handleCancelOrder,
    handleOpenSettle,
    handleCloseSettle,
    handleSettled,
    handleDownloadInvoice,
    settleOrder,
    selectedFacilityId,
    selectedFacility,
    isLoading,
    errorMessage,
  } = useOrderManagement();

  // Reject Deposit Modal state
  const [rejectOrder, setRejectOrder] =
    useState<AdminBookingSummaryResponse | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [isRejecting, setIsRejecting] = useState(false);
  const [rejectError, setRejectError] = useState<string | null>(null);

  // Invoice Preview & Print Modal state
  const [previewOrder, setPreviewOrder] =
    useState<AdminBookingSummaryResponse | null>(null);
  const [previewDetail, setPreviewDetail] =
    useState<AdminBookingDetailResponse | null>(null);
  const [isLoadingPreview, setIsLoadingPreview] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);

  const isAllFacilitiesSelected = selectedFacilityId === ALL_FACILITIES_ID;
  const shouldShowLoadingState = isLoading && visibleOrders.length === 0;
  const shouldShowEmptyState =
    !isLoading && !errorMessage && visibleOrders.length === 0;
  const shouldShowTable = visibleOrders.length > 0;

  const handleOpenReject = (order: AdminBookingSummaryResponse) => {
    setRejectOrder(order);
    setRejectReason("");
    setRejectError(null);
  };

  const handleSubmitReject = async (e: FormEvent) => {
    e.preventDefault();
    if (!rejectOrder) return;
    setIsRejecting(true);
    setRejectError(null);
    try {
      await updateOrderStatusApi(
        rejectOrder.id,
        "REJECTED",
        rejectReason.trim() || "Từ chối xác nhận cọc",
      );
      setRejectOrder(null);
      handleSettled();
    } catch (err) {
      setRejectError(getApiErrorMessage(err, "Không thể từ chối cọc."));
    } finally {
      setIsRejecting(false);
    }
  };

  const handleOpenPreview = async (order: AdminBookingSummaryResponse) => {
    setPreviewOrder(order);
    setPreviewDetail(null);
    setPreviewError(null);
    setIsLoadingPreview(true);
    try {
      const detail = await fetchBookingDetail(order.id);
      setPreviewDetail(detail);
    } catch (err) {
      setPreviewError(
        getApiErrorMessage(err, "Không thể tải chi tiết hóa đơn."),
      );
    } finally {
      setIsLoadingPreview(false);
    }
  };

  return (
    <section className="space-y-5">
      <header className="rounded-2xl border border-white/20 bg-gradient-to-r from-[#0f5d30] to-[#1f7a3d] px-5 py-4 shadow-[0_12px_24px_-16px_rgba(0,0,0,0.55)]">
        <h2 className="text-xl font-semibold text-white">
          Quản lý đơn đặt sân
        </h2>
        <p className="mt-1 text-sm text-white/80">
          {isAllFacilitiesSelected
            ? "Đang hiển thị đơn đặt sân của toàn bộ hệ thống."
            : `Đang hiển thị đơn đặt sân tại ${selectedFacility?.name}.`}
        </p>
      </header>

      {errorMessage ? (
        <div className="rounded-2xl border border-rose-200/40 bg-rose-500/15 px-5 py-3 text-sm text-rose-50">
          {errorMessage}
        </div>
      ) : null}

      <div className="rounded-lg border border-white/15 bg-[#005E2E]/34 p-4 shadow-md sm:p-5">
        {shouldShowLoadingState ? (
          <div className="px-4 py-8 text-center text-sm text-white/75">
            Đang tải danh sách đơn đặt sân...
          </div>
        ) : null}

        {shouldShowTable ? (
          <div className="overflow-x-auto rounded-lg border border-white/15 bg-[#005E2E]/32 p-2">
            <OrderManagementTable
              orders={visibleOrders}
              onConfirmDeposit={handleConfirmDeposit}
              onRejectDeposit={handleOpenReject}
              onCancelOrder={handleCancelOrder}
              onSettleBooking={handleOpenSettle}
              onDownloadInvoice={handleDownloadInvoice}
              onPreviewInvoice={handleOpenPreview}
            />
          </div>
        ) : null}

        {shouldShowEmptyState ? (
          <div className="px-4 py-8 text-center text-sm text-white/75">
            Chưa có đơn đặt sân trong khu vực đang chọn.
          </div>
        ) : null}
      </div>

      {settleOrder ? (
        <SettleInvoiceModal
          bookingId={settleOrder.id}
          venueName={settleOrder.venueName}
          onClose={handleCloseSettle}
          onSettled={handleSettled}
        />
      ) : null}

      {/* Modal: Từ chối cọc */}
      {rejectOrder ? (
        <div className="fixed inset-0 z-[1100] flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-white/20 bg-gradient-to-b from-[#004f27] to-[#00361a] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/15 px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300">
                  <AlertTriangle size={20} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">
                    Từ chối xác nhận cọc #{rejectOrder.id}
                  </h3>
                  <p className="text-xs text-white/75">
                    {rejectOrder.customerName} — {rejectOrder.pitchName}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setRejectOrder(null)}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 text-white/70 transition hover:bg-white/10 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmitReject} className="space-y-4 p-6">
              <div className="space-y-2">
                <label
                  htmlFor="reject-reason"
                  className="block text-sm font-medium text-green-100"
                >
                  Lý do từ chối cọc
                </label>
                <textarea
                  id="reject-reason"
                  rows={3}
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="Ví dụ: Chưa nhận được tiền chuyển khoản, sai nội dung chuyển khoản..."
                  className="w-full rounded-xl border border-emerald-500/50 bg-[#0f4d2a] px-4 py-3 text-sm text-white placeholder:text-emerald-100/60 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400"
                  required
                />
              </div>

              {rejectError ? (
                <div className="rounded-lg border border-rose-300/40 bg-rose-500/20 px-4 py-2.5 text-sm text-rose-100">
                  {rejectError}
                </div>
              ) : null}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setRejectOrder(null)}
                  disabled={isRejecting}
                  className="rounded-xl border border-white/20 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Đóng
                </button>
                <button
                  type="submit"
                  disabled={isRejecting}
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-700 disabled:opacity-60"
                >
                  {isRejecting ? <Loader2 size={16} className="animate-spin" /> : null}
                  Xác nhận từ chối
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {/* Modal: Xem trước & In hóa đơn */}
      {previewOrder ? (
        <div className="fixed inset-0 z-[1100] flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-white/20 bg-gradient-to-b from-[#004f27] to-[#00361a] shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/15 bg-[#004f27]/95 px-6 py-4 backdrop-blur-md">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300">
                  <Receipt size={20} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">
                    Xem trước hóa đơn #{previewOrder.id}
                  </h3>
                  <p className="text-xs text-white/75">{previewOrder.venueName}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewOrder(null)}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 text-white/70 transition hover:bg-white/10 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              {isLoadingPreview ? (
                <div className="flex items-center justify-center gap-2 py-12 text-sm text-white/80">
                  <Loader2 size={18} className="animate-spin" />
                  Đang tải chi tiết hóa đơn...
                </div>
              ) : previewError ? (
                <div className="rounded-xl border border-rose-300/40 bg-rose-500/20 px-4 py-3 text-sm text-rose-100">
                  {previewError}
                </div>
              ) : previewDetail ? (
                <div className="space-y-4 rounded-xl border border-white/15 bg-white/5 p-5 text-sm text-white">
                  <div className="flex flex-wrap justify-between gap-4 border-b border-white/10 pb-4">
                    <div>
                      <p className="text-xs uppercase tracking-wider text-emerald-200/80">
                        Khách hàng
                      </p>
                      <p className="mt-1 font-semibold">{previewDetail.customerName}</p>
                      <p className="text-xs text-white/75">{previewDetail.customerPhone}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs uppercase tracking-wider text-emerald-200/80">
                        Sân &amp; Ca đá
                      </p>
                      <p className="mt-1 font-semibold">{previewDetail.pitchName}</p>
                      <p className="text-xs text-white/75">
                        {previewDetail.startTime.slice(0, 5)} -{" "}
                        {previewDetail.endTime.slice(0, 5)} | {previewDetail.bookingDate}
                      </p>
                    </div>
                  </div>

                  {(previewDetail.depositNote || previewDetail.clientNote) ? (
                    <div className="rounded-lg border border-amber-300/30 bg-amber-500/15 px-3 py-2 text-xs text-amber-100">
                      <span className="font-semibold">Ghi chú khách hàng / chuyển cọc:</span>{" "}
                      {previewDetail.depositNote || previewDetail.clientNote}
                    </div>
                  ) : null}

                  {previewDetail.addOns && previewDetail.addOns.length > 0 ? (
                    <div className="space-y-2 border-b border-white/10 pb-4">
                      <p className="text-xs font-semibold uppercase tracking-wider text-emerald-200/80">
                        Dịch vụ đi kèm
                      </p>
                      {previewDetail.addOns.map((addon, idx) => (
                        <div key={idx} className="flex justify-between text-white/90">
                          <span>
                            {addon.serviceName || addon.name} × {addon.quantity}
                            {addon.unit ? ` (${addon.unit})` : ""}
                          </span>
                          <span>
                            {formatCompactPrice(addon.totalPrice ?? addon.price * addon.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : null}

                  <div className="space-y-2">
                    <div className="flex justify-between text-white/80">
                      <span>Tiền sân</span>
                      <span className="font-medium">
                        {formatCompactPrice(
                          previewDetail.pitchPrice ??
                            Math.max(
                              0,
                              previewDetail.totalPrice -
                                (previewDetail.addOns?.reduce(
                                  (sum, a) => sum + (a.totalPrice ?? a.price * a.quantity),
                                  0,
                                ) ?? 0),
                            ),
                        )}
                      </span>
                    </div>
                    {previewDetail.addOns && previewDetail.addOns.length > 0 ? (
                      <div className="flex justify-between text-white/80">
                        <span>Tổng dịch vụ đi kèm</span>
                        <span className="font-medium">
                          {formatCompactPrice(
                            previewDetail.serviceTotal ??
                              previewDetail.addOns.reduce(
                                (sum, a) => sum + (a.totalPrice ?? a.price * a.quantity),
                                0,
                              ),
                          )}
                        </span>
                      </div>
                    ) : null}
                    <div className="flex justify-between text-white/85">
                      <span>Tổng giá trị đơn</span>
                      <span className="font-semibold">
                        {formatCompactPrice(previewDetail.totalPrice)}
                      </span>
                    </div>
                    <div className="flex justify-between text-lime-200">
                      <span>Tiền cọc</span>
                      <span className="font-semibold">
                        {formatCompactPrice(previewDetail.depositAmount)}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-white/10 pt-2 text-base font-bold text-emerald-300">
                      <span>Còn lại</span>
                      <span>
                        {formatCompactPrice(
                          Math.max(0, previewDetail.totalPrice - previewDetail.depositAmount),
                        )}
                      </span>
                    </div>
                  </div>
                </div>
              ) : null}

              <div className="flex items-center justify-end gap-3 border-t border-white/15 pt-4">
                <button
                  type="button"
                  onClick={() => setPreviewOrder(null)}
                  className="rounded-xl border border-white/20 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Đóng
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
                >
                  <Printer size={16} />
                  In hóa đơn
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
