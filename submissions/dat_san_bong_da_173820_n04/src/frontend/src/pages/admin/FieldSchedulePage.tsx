import { useState } from "react";
import { CalendarDays, CalendarRange, Lock, Unlock, X, Loader2 } from "lucide-react";

import { ALL_FACILITIES_ID } from "../../features/booking/constants/booking.constants";
import { FieldScheduleTable, useFieldSchedule } from "../../features/booking";
import { formatCompactPrice, getRangeLabel } from "../../features/booking/utils/booking.utils";

function formatDisplayDate(dateStr: string): string {
  const [, m, d] = dateStr.split("-");
  return `${d}/${m}`;
}

export function FieldSchedulePage() {
  const {
    fieldScheduleRows,
    weeklyDates,
    weeklyScheduleMap,
    viewMode,
    setViewMode,
    handleClickSlot,
    selectedSlotDetail,
    closeSlotModal,
    blockSlot,
    unblockSlot,
    isMutatingSlot,
    slotActionError,
    selectedFacility,
    selectedFacilityId,
    selectedDate,
    setSelectedDate,
    isLoading,
    error,
  } = useFieldSchedule();

  const [blockReason, setBlockReason] = useState("Bảo trì định kỳ");

  const isAllFacilitiesSelected = selectedFacilityId === ALL_FACILITIES_ID;
  const shouldShowLoadingState = isLoading && fieldScheduleRows.length === 0;
  const shouldShowErrorState = !isLoading && Boolean(error);
  const shouldShowEmptyState =
    !isLoading && !error && fieldScheduleRows.length === 0;
  const shouldShowDayTable =
    viewMode === "day" && !isLoading && !error && fieldScheduleRows.length > 0;
  const shouldShowWeekTable =
    viewMode === "week" && !isLoading && !error && fieldScheduleRows.length > 0;

  return (
    <section className="space-y-5">
      <header className="flex flex-col gap-4 rounded-2xl border border-white/15 bg-[#005E2E]/38 px-5 py-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-white">Quản lý lịch sân</h2>
          <p className="mt-1 text-sm text-white/80">
            {isAllFacilitiesSelected
              ? "Đang hiển thị lịch của toàn bộ khu sân trong hệ thống."
              : `Đang hiển thị lịch của ${selectedFacility?.name}.`}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="rounded-full border border-white/20 bg-white/8 px-3 py-1 text-xs font-medium text-white/90">
              Trống (Bấm để khóa bảo trì)
            </span>
            <span className="rounded-full border border-amber-100/70 bg-amber-300/30 px-3 py-1 text-xs font-medium text-amber-50">
              Đã cọc
            </span>
            <span className="rounded-full border border-slate-200/45 bg-white/12 px-3 py-1 text-xs font-medium text-slate-100">
              Khóa/Bảo trì (Bấm để mở khóa)
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-xl border border-white/15 bg-black/25 p-1">
            <button
              type="button"
              onClick={() => setViewMode("day")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                viewMode === "day"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-white/70 hover:text-white"
              }`}
            >
              <CalendarDays size={14} />
              Xem Ngày
            </button>
            <button
              type="button"
              onClick={() => setViewMode("week")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                viewMode === "week"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-white/70 hover:text-white"
              }`}
            >
              <CalendarRange size={14} />
              Xem Tuần (7 ngày)
            </button>
          </div>

          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="rounded-lg border border-white/20 bg-[#0f4d2a] px-3 py-2 text-sm text-white outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400 [color-scheme:dark]"
          />
        </div>
      </header>

      {shouldShowLoadingState ? (
        <div className="py-10 text-center text-white/70">
          Đang tải dữ liệu...
        </div>
      ) : null}

      {shouldShowErrorState ? (
        <div className="py-10 text-center text-red-400">{error}</div>
      ) : null}

      {shouldShowEmptyState ? (
        <div className="py-10 text-center text-white/70">
          Không có lịch sân cho ngày đã chọn.
        </div>
      ) : null}

      {shouldShowDayTable ? (
        <div className="w-full overflow-x-auto">
          <FieldScheduleTable
            rows={fieldScheduleRows}
            onSlotClick={handleClickSlot}
          />
        </div>
      ) : null}

      {shouldShowWeekTable ? (
        <div className="overflow-x-auto rounded-2xl border border-white/15 bg-[#005E2E]/32">
          <table className="min-w-max w-full border-separate border-spacing-0 text-sm">
            <thead>
              <tr>
                <th className="sticky left-0 z-30 w-[220px] border-b border-r border-white/20 bg-[#005E2E] px-4 py-3 text-left font-semibold text-white">
                  Sân / Ngày
                </th>
                {weeklyDates.map((date) => (
                  <th
                    key={date}
                    className={`min-w-[140px] border-b border-white/20 px-3 py-3 text-center text-white ${
                      date === selectedDate ? "bg-[#004f27]" : "bg-[#005E2E]"
                    }`}
                  >
                    <p className="font-semibold">{formatDisplayDate(date)}</p>
                    <p className="text-[11px] font-normal text-white/70">{date}</p>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {fieldScheduleRows.map((pitchRow) => (
                <tr key={pitchRow.fieldId}>
                  <th
                    scope="row"
                    className="sticky left-0 z-20 border-b border-r border-white/15 bg-[#005E2E] px-4 py-3 text-left font-semibold text-white"
                  >
                    <p>{pitchRow.fieldName}</p>
                    <p className="text-xs font-normal text-white/75">{pitchRow.fieldType}</p>
                  </th>
                  {weeklyDates.map((date) => {
                    const dayRows = weeklyScheduleMap[date] ?? [];
                    const matched = dayRows.find((r) => r.fieldId === pitchRow.fieldId);
                    const slots = matched ? Object.values(matched.slots) : [];
                    const bookedCount = slots.filter((s) => s.status === "BOOKED").length;
                    const maintCount = slots.filter((s) => s.status === "MAINTENANCE").length;
                    const availCount = Math.max(0, slots.length - bookedCount - maintCount);

                    return (
                      <td
                        key={`${pitchRow.fieldId}-${date}`}
                        className="border-b border-r border-white/10 p-1.5"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedDate(date);
                            setViewMode("day");
                          }}
                          className="w-full rounded-lg border border-white/15 bg-white/5 p-2.5 text-left text-xs transition hover:border-emerald-300/60 hover:bg-white/10"
                        >
                          <p className="font-semibold text-emerald-200">
                            Trống: {availCount}
                          </p>
                          <p className="mt-0.5 text-amber-200">
                            Đã cọc: {bookedCount}
                          </p>
                          {maintCount > 0 ? (
                            <p className="mt-0.5 text-slate-300">
                              Bảo trì: {maintCount}
                            </p>
                          ) : null}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {/* Modal chi tiết slot */}
      {selectedSlotDetail ? (
        <div className="fixed inset-0 z-[1100] flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-white/20 bg-gradient-to-b from-[#004f27] to-[#00361a] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/15 px-6 py-4">
              <div>
                <h3 className="text-lg font-bold text-white">
                  Chi tiết ca sân — {getRangeLabel(selectedSlotDetail.timeSlot)}
                </h3>
                <p className="text-xs text-white/75">
                  {selectedSlotDetail.fieldName} ({selectedSlotDetail.facilityName}) •{" "}
                  {selectedDate}
                </p>
              </div>
              <button
                type="button"
                onClick={closeSlotModal}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 text-white/70 transition hover:bg-white/10 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4 p-6 text-sm text-white">
              <div className="rounded-xl border border-white/15 bg-white/5 p-4 space-y-2">
                <div className="flex justify-between">
                  <span className="text-white/70">Trạng thái:</span>
                  <span className="font-semibold">
                    {selectedSlotDetail.slot.status === "BOOKED"
                      ? "Đã cọc"
                      : selectedSlotDetail.slot.status === "MAINTENANCE"
                      ? "Khóa / Bảo trì"
                      : "Còn trống"}
                  </span>
                </div>
                {selectedSlotDetail.slot.price != null ? (
                  <div className="flex justify-between">
                    <span className="text-white/70">Giá ca:</span>
                    <span className="font-semibold text-emerald-200">
                      {formatCompactPrice(selectedSlotDetail.slot.price)}
                    </span>
                  </div>
                ) : null}
                {selectedSlotDetail.slot.status === "BOOKED" ? (
                  <>
                    <div className="flex justify-between">
                      <span className="text-white/70">Khách hàng:</span>
                      <span className="font-semibold">
                        {selectedSlotDetail.slot.customerName ?? "N/A"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-white/70">Số điện thoại:</span>
                      <span>{selectedSlotDetail.slot.phone ?? "N/A"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-white/70">Tiền cọc:</span>
                      <span className="font-semibold text-lime-200">
                        {selectedSlotDetail.slot.deposit ?? "0đ"}
                      </span>
                    </div>
                  </>
                ) : null}
                {selectedSlotDetail.slot.status === "MAINTENANCE" &&
                selectedSlotDetail.slot.customerName ? (
                  <div className="flex justify-between">
                    <span className="text-white/70">Lý do khóa:</span>
                    <span className="font-medium text-amber-200">
                      {selectedSlotDetail.slot.customerName}
                    </span>
                  </div>
                ) : null}
              </div>

              {selectedSlotDetail.slot.status === "AVAILABLE" ? (
                <div className="space-y-2">
                  <label
                    htmlFor="block-slot-reason"
                    className="block text-sm font-medium text-green-100"
                  >
                    Lý do khóa bảo trì
                  </label>
                  <input
                    id="block-slot-reason"
                    type="text"
                    value={blockReason}
                    onChange={(e) => setBlockReason(e.target.value)}
                    placeholder="Ví dụ: Bảo trì mặt cỏ, sửa đèn..."
                    className="w-full rounded-xl border border-emerald-500/50 bg-[#0f4d2a] px-4 py-2.5 text-sm text-white placeholder:text-emerald-100/60 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400"
                  />
                </div>
              ) : null}

              {slotActionError ? (
                <div className="rounded-lg border border-rose-300/40 bg-rose-500/20 px-4 py-2.5 text-sm text-rose-100">
                  {slotActionError}
                </div>
              ) : null}

              <div className="flex items-center justify-end gap-3 border-t border-white/15 pt-4">
                <button
                  type="button"
                  onClick={closeSlotModal}
                  disabled={isMutatingSlot}
                  className="rounded-xl border border-white/20 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Đóng
                </button>

                {selectedSlotDetail.slot.status === "AVAILABLE" ? (
                  <button
                    type="button"
                    disabled={isMutatingSlot}
                    onClick={() => void blockSlot(blockReason)}
                    className="inline-flex items-center gap-2 rounded-xl bg-amber-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-700 disabled:opacity-60"
                  >
                    {isMutatingSlot ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <Lock size={16} />
                    )}
                    Khóa bảo trì
                  </button>
                ) : null}

                {selectedSlotDetail.slot.status === "MAINTENANCE" ? (
                  <button
                    type="button"
                    disabled={isMutatingSlot}
                    onClick={() => void unblockSlot()}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
                  >
                    {isMutatingSlot ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <Unlock size={16} />
                    )}
                    Mở khóa
                  </button>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
