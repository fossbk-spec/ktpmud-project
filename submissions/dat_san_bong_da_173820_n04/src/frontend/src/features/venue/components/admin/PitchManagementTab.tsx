import { UploadCloud, Plus, Pencil, Trash2, Save, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

import { useVenueContext } from "../../hooks/useVenueContext";
import { useVenueForm } from "../../hooks/useVenueForm";
import { usePitchManagementForm } from "../../hooks/usePitchManagementForm";
import { ALL_FACILITIES_ID } from "../../model/VenueContext";
import { ServiceManagementPanel } from "./ServiceManagementPanel";
import { getApiErrorMessage } from "../../../../shared/utils/apiError";
import { Button } from "../../../../shared/components/Button";
import {
  fetchPitchesByVenue,
  createPitch,
  updatePitch,
  deletePitch as deletePitchApi,
  createVenue,
  updateVenue,
} from "../../api/venueApi";
import type { PitchDetailResponse } from "../../types/venue.types";
import {
  pitchTypeToBackend,
  pitchTypeDisplayLabel,
} from "../../utils/pitchManagement.utils";

const cardClass =
  "rounded-xl border border-green-600 bg-[#005e2e]/80 p-6 shadow-md backdrop-blur-sm";
const labelClass = "text-sm font-medium text-green-100";
const fieldClass =
  "w-full rounded-lg border border-emerald-500/50 bg-[#0f4d2a] px-4 py-3 text-sm text-white outline-none transition placeholder:text-emerald-100/60 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400 [&>option]:bg-white [&>option]:text-slate-900";
const errorTextClass = "text-sm text-red-300";

async function compressImageToJpegDataUrl(
  file: File,
  maxWidth = 720,
  quality = 0.72,
): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("Không thể đọc tệp ảnh đã chọn."));
      image.src = objectUrl;
    });

    const scale = img.width > maxWidth ? maxWidth / img.width : 1;
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Trình duyệt không hỗ trợ xử lý ảnh.");
    }
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);
    return canvas.toDataURL("image/jpeg", quality);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function PitchManagementTab() {
  const { facilities, selectedVenueId, setSelectedVenueId, refreshFacilities } =
    useVenueContext();
  const [pitches, setPitches] = useState<PitchDetailResponse[]>([]);
  const [isLoadingPitches, setIsLoadingPitches] = useState(false);

  const [selectedPitch, setSelectedPitch] = useState<PitchDetailResponse | null>(null);
  const [pitchFormMode, setPitchFormMode] = useState<"CREATE" | "EDIT" | null>(null);

  const [venueFormMode, setVenueFormMode] = useState<"CREATE" | "EDIT" | null>(null);
  const [isSavingVenue, setIsSavingVenue] = useState(false);
  const [isSavingPitch, setIsSavingPitch] = useState(false);

  const [submitError, setSubmitError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  const isAllSelected = selectedVenueId === ALL_FACILITIES_ID || selectedVenueId === "all";
  const effectiveVenueId = useMemo(() => {
    if (!isAllSelected && selectedVenueId && Number.isFinite(Number(selectedVenueId)) && Number(selectedVenueId) > 0) {
      return selectedVenueId;
    }
    return facilities[0]?.id ?? "";
  }, [facilities, isAllSelected, selectedVenueId]);

  const numericEffectiveVenueId = Number(effectiveVenueId);
  const hasValidVenue =
    Boolean(effectiveVenueId) &&
    Number.isFinite(numericEffectiveVenueId) &&
    numericEffectiveVenueId > 0;

  const currentVenue =
    facilities.find((f) => f.id === effectiveVenueId) ?? null;

  const existingVenueForForm = useMemo(() => {
    return currentVenue
      ? {
          name: currentVenue.name,
          address: currentVenue.address,
          district: currentVenue.district ?? "",
          description: currentVenue.description ?? "",
          imageUrl: currentVenue.imageUrl ?? null,
        }
      : null;
  }, [currentVenue]);

  const venueForm = useVenueForm({
    mode: venueFormMode,
    existingVenue: existingVenueForForm,
  });

  const pitchForm = usePitchManagementForm({
    selectedPitch,
    formMode: pitchFormMode,
  });

  // ─── Fetch pitches khi chọn venue ────────────────────────────────
  const loadPitches = useCallback(async (venueId: string) => {
    const numericId = Number(venueId);
    if (!Number.isFinite(numericId) || numericId <= 0) {
      setPitches([]);
      return;
    }
    setIsLoadingPitches(true);
    try {
      const data = await fetchPitchesByVenue(numericId);
      setPitches(data);
    } catch (error) {
      setPitches([]);
      setSubmitError(getApiErrorMessage(error, "Không thể tải danh sách sân con."));
    } finally {
      setIsLoadingPitches(false);
    }
  }, []);

  useEffect(() => {
    if (!hasValidVenue) {
      setPitches([]);
      setPitchFormMode(null);
      setSelectedPitch(null);
      return;
    }
    void loadPitches(effectiveVenueId);
    setPitchFormMode(null);
    setSelectedPitch(null);
  }, [effectiveVenueId, hasValidVenue, loadPitches]);

  // ─── Venue submit ────────────────────────────────────────────────
  const onVenueSubmit = venueForm.handleSubmit(async (data) => {
    try {
      setSubmitError(null);
      setIsSavingVenue(true);

      let imageUrl: string | null | undefined =
        venueFormMode === "EDIT" ? currentVenue?.imageUrl ?? null : null;

      if (data.imageFile) {
        imageUrl = await compressImageToJpegDataUrl(data.imageFile, 720, 0.72);
      }

      const payload = {
        name: data.venueName,
        address: data.venueAddress,
        district: data.venueDistrict?.trim() || undefined,
        description: data.venueDescription || "",
        ...(imageUrl !== undefined ? { imageUrl } : {}),
      };

      let targetSelectId: string | undefined;
      if (venueFormMode === "CREATE") {
        const created = await createVenue(payload);
        if (created?.id) {
          targetSelectId = String(created.id);
        }
        setSavedMessage("Tạo khu sân thành công!");
      } else if (venueFormMode === "EDIT" && currentVenue) {
        await updateVenue(Number(currentVenue.id), payload);
        targetSelectId = currentVenue.id;
        setSavedMessage("Cập nhật khu sân thành công!");
      }

      setVenueFormMode(null);
      await refreshFacilities(targetSelectId);

      setTimeout(() => setSavedMessage(null), 3000);
    } catch (error) {
      setSubmitError(getApiErrorMessage(error));
    } finally {
      setIsSavingVenue(false);
    }
  });

  // ─── Pitch submit ───────────────────────────────────────────────
  const onPitchSubmit = pitchForm.handleSubmit(async (data) => {
    if (!hasValidVenue) {
      setSubmitError("Vui lòng chọn 1 khu sân cụ thể trước khi thao tác sân con.");
      return;
    }

    try {
      setSubmitError(null);
      setIsSavingPitch(true);

      const payload = {
        name: data.pitchName,
        pitchType: pitchTypeToBackend(data.pitchType),
        isActive: true,
        slotPrices: data.slotPrices.map((s, idx) => ({
          slotNumber: idx + 1,
          weekdayPrice: s.weekdayPrice,
          weekendPrice: s.weekendPrice,
        })),
      };

      if (pitchFormMode === "CREATE") {
        await createPitch(numericEffectiveVenueId, payload);
        setSavedMessage("Thêm sân con thành công!");
      } else if (pitchFormMode === "EDIT" && selectedPitch) {
        await updatePitch(selectedPitch.id, payload);
        setSavedMessage("Cập nhật sân con thành công!");
      }

      setPitchFormMode(null);
      setSelectedPitch(null);
      await loadPitches(effectiveVenueId);
      setTimeout(() => setSavedMessage(null), 3000);
    } catch (error) {
      setSubmitError(getApiErrorMessage(error));
    } finally {
      setIsSavingPitch(false);
    }
  });

  // ─── Delete pitch ───────────────────────────────────────────────
  const handleDeletePitch = async (pitchId: number) => {
    if (!window.confirm("Bạn có chắc muốn xóa sân con này?")) {
      return;
    }
    try {
      setSubmitError(null);
      await deletePitchApi(pitchId);
      setSavedMessage("Xóa sân con thành công!");
      await loadPitches(effectiveVenueId);
      setTimeout(() => setSavedMessage(null), 3000);
    } catch (error) {
      setSubmitError(getApiErrorMessage(error));
    }
  };

  // ─── RENDER ─────────────────────────────────────────────────────
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h3 className="text-xl font-semibold text-white">Quản lý Sân Bóng</h3>
        <p className="text-sm text-green-200">
          Thiết lập khu sân, cấu hình sân con và giá từng ca theo mô hình vận hành SaaS.
        </p>
      </div>

      {savedMessage ? (
        <div className="rounded-xl border border-emerald-300/40 bg-emerald-500/20 px-4 py-3 text-sm font-medium text-emerald-100">
          {savedMessage}
        </div>
      ) : null}

      {submitError ? (
        <div className="rounded-xl border border-red-400/50 bg-red-500/15 px-4 py-3 text-sm text-red-200">
          {submitError}
        </div>
      ) : null}

      {/* ═══════════ SECTION 1: KHU SÂN (VENUE) ═══════════ */}
      <section className={`${cardClass} space-y-5`}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h4 className="text-lg font-semibold text-white">1. Thông tin Khu Sân</h4>
            <p className="text-sm text-green-200">
              Chọn khu sân có sẵn hoặc tạo mới. Ảnh đại diện và mô tả được chỉnh trong hộp thoại riêng.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setSubmitError(null);
              setVenueFormMode("CREATE");
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
          >
            <Plus className="h-4 w-4" />
            Tạo khu sân mới
          </button>
        </div>

        {isAllSelected && hasValidVenue ? (
          <div className="rounded-xl border border-amber-300/35 bg-amber-500/15 px-4 py-2.5 text-xs text-amber-100">
            Bạn đang chọn &ldquo;Tất cả khu sân&rdquo; trên thanh trên cùng. Hệ thống tự động hiển thị{" "}
            <span className="font-semibold">{currentVenue?.name}</span> để bạn thao tác sân con và dịch vụ.
          </div>
        ) : null}

        {facilities.length === 0 ? (
          <div className="rounded-xl border border-white/15 bg-white/5 px-4 py-5 text-sm text-green-100">
            Chưa có khu sân nào. Hãy bấm &ldquo;Tạo khu sân mới&rdquo; để bắt đầu.
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <label htmlFor="venue-select" className={labelClass}>
              Chọn Khu Sân
            </label>
            <div className="flex items-center gap-3">
              <select
                id="venue-select"
                className={`${fieldClass} flex-1`}
                value={effectiveVenueId}
                onChange={(e) => setSelectedVenueId(e.target.value)}
              >
                {facilities.map((facility) => (
                  <option key={facility.id} value={facility.id} className="bg-white text-slate-900">
                    {facility.name}
                  </option>
                ))}
              </select>
              {currentVenue ? (
                <button
                  type="button"
                  onClick={() => {
                    setSubmitError(null);
                    setVenueFormMode("EDIT");
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-sky-300/35 bg-sky-500/20 px-3.5 py-2.5 text-xs font-semibold text-sky-100 transition hover:bg-sky-500/30"
                  title="Sửa thông tin khu sân"
                >
                  <Pencil className="h-4 w-4" />
                  Sửa khu sân
                </button>
              ) : null}
            </div>
            {currentVenue?.address ? (
              <p className="text-xs text-green-200/90">Địa chỉ: {currentVenue.address}</p>
            ) : null}
            {currentVenue?.description ? (
              <p className="text-xs text-emerald-100/80 line-clamp-2">
                Mô tả: {currentVenue.description}
              </p>
            ) : null}
          </div>
        )}
      </section>

      {/* ═══════════ SECTION 2: DANH SÁCH SÂN CON ═══════════ */}
      {hasValidVenue && (
        <section className={`${cardClass} space-y-6`}>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <h4 className="text-lg font-semibold text-white">2. Danh sách Sân con</h4>
              <p className="text-sm text-green-200">
                Quản lý các sân con thuộc khu sân <span className="font-semibold text-white">{currentVenue?.name}</span>.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSubmitError(null);
                setSelectedPitch(null);
                setPitchFormMode("CREATE");
              }}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
            >
              <Plus className="h-4 w-4" />
              Thêm sân con mới
            </button>
          </div>

          {isLoadingPitches ? (
            <div className="py-4 text-sm text-green-200">Đang tải danh sách sân con...</div>
          ) : pitches.length > 0 ? (
            <div className="overflow-x-auto rounded-xl border border-green-600 bg-green-900/30">
              <table className="w-full text-left text-sm text-white">
                <thead className="bg-[#005e2e]/50 text-xs uppercase text-green-100">
                  <tr>
                    <th scope="col" className="px-4 py-3">Tên sân con</th>
                    <th scope="col" className="px-4 py-3">Loại sân</th>
                    <th scope="col" className="px-4 py-3">Trạng thái</th>
                    <th scope="col" className="px-4 py-3 text-right">Hành động</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-green-600/50">
                  {pitches.map((pitch) => (
                    <tr key={pitch.id} className="hover:bg-green-800/40">
                      <td className="px-4 py-3 font-medium">{pitch.name}</td>
                      <td className="px-4 py-3">{pitchTypeDisplayLabel(pitch.pitchType)}</td>
                      <td className="px-4 py-3">
                        {pitch.isActive ? (
                          <span className="rounded-full border border-green-400/40 bg-green-500/20 px-2.5 py-1 text-xs font-medium text-green-200">
                            Hoạt động
                          </span>
                        ) : (
                          <span className="rounded-full border border-red-400/40 bg-red-500/20 px-2.5 py-1 text-xs font-medium text-red-200">
                            Bảo trì
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-3">
                          <button
                            type="button"
                            onClick={() => {
                              setSubmitError(null);
                              setSelectedPitch(pitch);
                              setPitchFormMode("EDIT");
                            }}
                            className="text-blue-300 transition hover:text-blue-100"
                            title="Sửa sân con"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeletePitch(pitch.id)}
                            className="text-red-300 transition hover:text-red-100"
                            title="Xóa sân con"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-4 text-sm italic text-green-200">
              Khu sân này chưa có sân con nào. Vui lòng bấm &ldquo;Thêm sân con mới&rdquo;.
            </div>
          )}
        </section>
      )}

      {hasValidVenue && (
        <ServiceManagementPanel venueId={numericEffectiveVenueId} />
      )}

      {/* ═══════════ MODAL: THÊM / SỬA KHU SÂN ═══════════ */}
      {venueFormMode !== null && (
        <div className="fixed inset-0 z-[1050] flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
          <div className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-white/20 bg-gradient-to-b from-[#004f27] to-[#00361a] shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/15 bg-[#004f27]/95 px-6 py-4 backdrop-blur-md">
              <div>
                <h4 className="text-lg font-bold text-white">
                  {venueFormMode === "CREATE" ? "Tạo khu sân mới" : "Cập nhật thông tin khu sân"}
                </h4>
                <p className="text-xs text-green-200">
                  Điền đầy đủ tên khu sân, địa chỉ, mô tả và ảnh đại diện.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setVenueFormMode(null)}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 text-white/70 transition hover:bg-white/10 hover:text-white"
                aria-label="Đóng"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={onVenueSubmit} className="space-y-5 p-6">
              <div className="flex flex-col gap-2">
                <label htmlFor="venue-name" className={labelClass}>
                  Tên khu sân
                </label>
                <input
                  id="venue-name"
                  {...venueForm.register("venueName")}
                  className={fieldClass}
                  placeholder="Nhập tên khu sân"
                />
                {venueForm.errors.venueName ? (
                  <p className={errorTextClass}>{venueForm.errors.venueName.message}</p>
                ) : null}
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="venue-address" className={labelClass}>
                  Địa chỉ chi tiết
                </label>
                <input
                  id="venue-address"
                  {...venueForm.register("venueAddress")}
                  className={fieldClass}
                  placeholder="Nhập địa chỉ chi tiết"
                />
                {venueForm.errors.venueAddress ? (
                  <p className={errorTextClass}>{venueForm.errors.venueAddress.message}</p>
                ) : null}
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="venue-district" className={labelClass}>
                  Quận / Huyện
                </label>
                <input
                  id="venue-district"
                  {...venueForm.register("venueDistrict")}
                  className={fieldClass}
                  placeholder="Ví dụ: Hai Bà Trưng, Cầu Giấy, Đống Đa..."
                />
                {venueForm.errors.venueDistrict ? (
                  <p className={errorTextClass}>{venueForm.errors.venueDistrict.message}</p>
                ) : null}
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="venue-description" className={labelClass}>
                  Mô tả khu sân
                </label>
                <textarea
                  id="venue-description"
                  rows={4}
                  {...venueForm.register("venueDescription")}
                  className={fieldClass}
                  placeholder="Giới thiệu tiện ích, bãi giữ xe, chất lượng mặt cỏ, đèn chiếu sáng..."
                />
                {venueForm.errors.venueDescription ? (
                  <p className={errorTextClass}>{venueForm.errors.venueDescription.message}</p>
                ) : null}
              </div>

              <div className="flex flex-col gap-2">
                <p className={labelClass}>Ảnh đại diện khu sân</p>
                <label
                  htmlFor="venue-avatar-file"
                  className={`flex w-full cursor-pointer flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed px-6 py-7 text-center transition ${
                    venueForm.isDragActive
                      ? "border-green-300 bg-green-800/40"
                      : "border-green-500 bg-green-900/30 hover:bg-green-800/40"
                  }`}
                  onDragOver={(event) => {
                    event.preventDefault();
                    venueForm.setIsDragActive(true);
                  }}
                  onDragLeave={() => venueForm.setIsDragActive(false)}
                  onDrop={venueForm.handleImageDrop}
                >
                  <UploadCloud className="h-8 w-8 text-green-200" />
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-white">
                      Kéo thả ảnh vào đây hoặc bấm để chọn
                    </p>
                    <p className="text-xs text-green-200">PNG, JPG, WEBP - tối đa 10MB</p>
                  </div>
                  <input
                    id="venue-avatar-file"
                    type="file"
                    accept="image/*"
                    className="hidden w-full"
                    name={venueForm.imageFileField.name}
                    ref={venueForm.imageFileField.ref}
                    onBlur={venueForm.imageFileField.onBlur}
                    onChange={venueForm.handleImageChange}
                  />
                </label>
              </div>

              <div className="flex flex-col gap-2">
                <p className={labelClass}>Xem trước ảnh đại diện</p>
                <div className="flex h-[200px] w-full items-center justify-center overflow-hidden rounded-lg border border-green-600 bg-green-900/30">
                  {venueForm.previewUrl ? (
                    <img
                      src={venueForm.previewUrl}
                      alt={venueForm.previewName || "Preview khu sân"}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <p className="px-6 text-center text-sm text-green-200">
                      Chưa có ảnh được chọn. Vùng xem trước sẽ hiển thị sau khi tải ảnh lên.
                    </p>
                  )}
                </div>
                {venueForm.previewName ? (
                  <p className="text-xs text-green-100">Tệp: {venueForm.previewName}</p>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 border-t border-white/15 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setVenueFormMode(null)}
                  className="h-[46px] w-full max-w-[120px]"
                >
                  <X className="mr-1.5 h-4 w-4" />
                  Hủy
                </Button>
                <Button type="submit" loading={isSavingVenue} className="h-[46px] w-full max-w-[220px]">
                  <Save className="mr-1.5 h-4 w-4" />
                  {venueFormMode === "CREATE" ? "Tạo khu sân" : "Cập nhật khu sân"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ═══════════ MODAL: THÊM / SỬA SÂN CON ═══════════ */}
      {pitchFormMode !== null && (
        <div className="fixed inset-0 z-[1050] flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
          <div className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-white/20 bg-gradient-to-b from-[#004f27] to-[#00361a] shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/15 bg-[#004f27]/95 px-6 py-4 backdrop-blur-md">
              <div>
                <h4 className="text-lg font-bold text-white">
                  {pitchFormMode === "CREATE" ? "Thêm Sân Con Mới" : "Cập nhật Sân Con"}
                </h4>
                <p className="text-xs text-green-200">
                  Khai báo tên sân con, loại sân và cấu hình bảng giá 6 khung giờ chuẩn (06:00–22:00).
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPitchFormMode(null);
                  setSelectedPitch(null);
                }}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 text-white/70 transition hover:bg-white/10 hover:text-white"
                aria-label="Đóng"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={onPitchSubmit} className="space-y-6 p-6">
              <div className="space-y-4">
                <div className="flex flex-col gap-2">
                  <label htmlFor="pitch-name" className={labelClass}>
                    Tên sân con
                  </label>
                  <input
                    id="pitch-name"
                    {...pitchForm.register("pitchName")}
                    className={fieldClass}
                    placeholder="Ví dụ: Sân số 1, Sân VIP"
                  />
                  {pitchForm.errors.pitchName ? (
                    <p className={errorTextClass}>{pitchForm.errors.pitchName.message}</p>
                  ) : null}
                </div>

                <div className="flex flex-col gap-2">
                  <label htmlFor="pitch-type" className={labelClass}>
                    Loại sân
                  </label>
                  <select
                    id="pitch-type"
                    {...pitchForm.register("pitchType")}
                    className={fieldClass}
                  >
                    <option value="5vs5" className="bg-white text-slate-900">5 vs 5</option>
                    <option value="7vs7" className="bg-white text-slate-900">7 vs 7</option>
                    <option value="11vs11" className="bg-white text-slate-900">11 vs 11</option>
                  </select>
                  {pitchForm.errors.pitchType ? (
                    <p className={errorTextClass}>{pitchForm.errors.pitchType.message}</p>
                  ) : null}
                </div>
              </div>

              <div className="space-y-4 border-t border-white/15 pt-5">
                <div className="space-y-1">
                  <h5 className="text-base font-semibold text-white">
                    Bảng giá theo Ca 90 Phút (6 khung giờ chuẩn 06:00–22:00)
                  </h5>
                  <p className="text-xs text-green-200">
                    Áp giá mặc định cho tất cả ca hoặc điều chỉnh từng ca giờ vàng.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
                  <div className="flex flex-col gap-2">
                    <label htmlFor="default-slot-price" className={labelClass}>
                      Giá mặc định cho tất cả các ca (VNĐ)
                    </label>
                    <input
                      id="default-slot-price"
                      type="number"
                      min="0"
                      value={pitchForm.defaultPriceInput}
                      onChange={(event) => pitchForm.setDefaultPriceInput(event.target.value)}
                      className={fieldClass}
                    />
                  </div>
                  <Button
                    type="button"
                    onClick={pitchForm.handleApplyDefaultPrice}
                    className="h-[46px] w-full sm:w-[160px]"
                  >
                    Áp dụng
                  </Button>
                </div>

                {pitchForm.applyPriceError ? (
                  <p className={errorTextClass}>{pitchForm.applyPriceError}</p>
                ) : null}

                <div className="overflow-x-auto rounded-xl border border-green-600 bg-green-900/30">
                  <table className="w-full text-left text-sm text-white">
                    <thead className="bg-[#005e2e]/60 text-xs uppercase text-green-100">
                      <tr>
                        <th scope="col" className="px-4 py-3">Ca (90 phút)</th>
                        <th scope="col" className="px-4 py-3">Giá ngày thường (VNĐ)</th>
                        <th scope="col" className="px-4 py-3">Giá cuối tuần (VNĐ)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-green-600/50">
                      {pitchForm.timeSlots.map((slot, index) => (
                        <tr key={slot} className="hover:bg-green-800/40">
                          <td className="whitespace-nowrap px-4 py-3 font-medium">
                            Ca {slot}
                            <input
                              type="hidden"
                              {...pitchForm.register(`slotPrices.${index}.slotLabel` as const)}
                            />
                          </td>
                          <td className="px-4 py-2.5">
                            <div className="flex flex-col gap-1">
                              <input
                                type="number"
                                min="0"
                                {...pitchForm.register(
                                  `slotPrices.${index}.weekdayPrice` as const,
                                  { valueAsNumber: true },
                                )}
                                className={`${fieldClass} px-3 py-2`}
                              />
                              {pitchForm.errors.slotPrices?.[index]?.weekdayPrice ? (
                                <p className={errorTextClass}>
                                  {pitchForm.errors.slotPrices[index]?.weekdayPrice?.message}
                                </p>
                              ) : null}
                            </div>
                          </td>
                          <td className="px-4 py-2.5">
                            <div className="flex flex-col gap-1">
                              <input
                                type="number"
                                min="0"
                                {...pitchForm.register(
                                  `slotPrices.${index}.weekendPrice` as const,
                                  { valueAsNumber: true },
                                )}
                                className={`${fieldClass} px-3 py-2`}
                              />
                              {pitchForm.errors.slotPrices?.[index]?.weekendPrice ? (
                                <p className={errorTextClass}>
                                  {pitchForm.errors.slotPrices[index]?.weekendPrice?.message}
                                </p>
                              ) : null}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 border-t border-white/15 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setPitchFormMode(null);
                    setSelectedPitch(null);
                  }}
                  className="h-[46px] w-full max-w-[130px]"
                >
                  Hủy
                </Button>
                <Button
                  type="submit"
                  loading={isSavingPitch}
                  className="h-[46px] w-full max-w-[240px]"
                >
                  <Save className="mr-1.5 h-4 w-4" />
                  Lưu cấu hình sân con
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
