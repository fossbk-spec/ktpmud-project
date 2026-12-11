import { type FormEvent, useCallback, useEffect, useState } from "react";
import { Loader2, Pencil, Plus, Save, Trash2, X } from "lucide-react";

import {
  createAdminVenueService,
  deleteAdminVenueService,
  fetchAdminVenueServices,
  updateAdminVenueService,
  type ServiceItemPayload,
} from "../../api/venueApi";
import type { ServiceItemResponse } from "../../types/venue.types";
import { formatMoney } from "@/features/booking/utils/booking.utils";
import { getApiErrorMessage } from "@/shared/utils/apiError";

interface ServiceManagementPanelProps {
  venueId: number;
}

const emptyForm: ServiceItemPayload = {
  name: "",
  description: "",
  price: 0,
  unit: "Lần",
  status: "ACTIVE",
};

const cardClass =
  "rounded-xl border border-green-600 bg-[#005e2e]/80 p-6 shadow-md backdrop-blur-sm";
const fieldClass =
  "w-full rounded-lg border border-emerald-500/50 bg-[#0f4d2a] px-4 py-3 text-sm text-white outline-none transition placeholder:text-emerald-100/60 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400 [&>option]:bg-white [&>option]:text-slate-900";

export function ServiceManagementPanel({ venueId }: ServiceManagementPanelProps) {
  const [services, setServices] = useState<ServiceItemResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<ServiceItemResponse | null>(null);
  const [formData, setFormData] = useState<ServiceItemPayload>(emptyForm);

  const loadServices = useCallback(async () => {
    if (!Number.isFinite(venueId) || venueId <= 0) {
      setServices([]);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAdminVenueServices(venueId);
      setServices(data);
    } catch (loadError) {
      setServices([]);
      setError(getApiErrorMessage(loadError, "Không thể tải danh sách dịch vụ."));
    } finally {
      setLoading(false);
    }
  }, [venueId]);

  useEffect(() => {
    void loadServices();
    setIsModalOpen(false);
    setEditingService(null);
    setFormData(emptyForm);
  }, [loadServices]);

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingService(null);
    setFormData(emptyForm);
  };

  const handleOpenCreate = () => {
    setError(null);
    setMessage(null);
    setEditingService(null);
    setFormData(emptyForm);
    setIsModalOpen(true);
  };

  const handleEdit = (service: ServiceItemResponse) => {
    setError(null);
    setMessage(null);
    setEditingService(service);
    setFormData({
      name: service.name,
      description: service.description ?? "",
      price: Number(service.price),
      unit: service.unit || "Lần",
      status: service.status || "ACTIVE",
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setMessage(null);

    try {
      const payload = {
        ...formData,
        price: Number(formData.price),
        status: formData.status || "ACTIVE",
      };

      if (editingService) {
        await updateAdminVenueService(editingService.id, payload);
        setMessage("Đã cập nhật dịch vụ.");
      } else {
        await createAdminVenueService(venueId, payload);
        setMessage("Đã thêm dịch vụ mới.");
      }

      closeModal();
      await loadServices();
    } catch (submitError) {
      setError(getApiErrorMessage(submitError, "Không thể lưu dịch vụ."));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (serviceId: number) => {
    if (!window.confirm("Bạn có chắc muốn xóa dịch vụ này?")) {
      return;
    }

    setError(null);
    setMessage(null);
    try {
      await deleteAdminVenueService(serviceId);
      setMessage("Đã xóa dịch vụ.");
      await loadServices();
      if (editingService?.id === serviceId) {
        closeModal();
      }
    } catch (deleteError) {
      setError(getApiErrorMessage(deleteError, "Không thể xóa dịch vụ."));
    }
  };

  return (
    <section className={`${cardClass} space-y-6`}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h4 className="text-lg font-semibold text-white">3. Dịch vụ đi kèm</h4>
          <p className="text-sm text-green-200">
            Quản lý danh mục dịch vụ bán kèm khi đặt sân và khi chốt hóa đơn.
          </p>
        </div>
        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
        >
          <Plus className="h-4 w-4" />
          Thêm dịch vụ mới
        </button>
      </div>

      {message && (
        <div className="rounded-xl border border-emerald-300/40 bg-emerald-500/20 px-4 py-3 text-sm font-medium text-emerald-100">
          {message}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-red-400/50 bg-red-500/15 p-4">
          <p className="text-sm text-red-200">{error}</p>
        </div>
      )}

      {loading ? (
        <div className="flex items-center gap-2 text-sm text-green-200">
          <Loader2 className="h-4 w-4 animate-spin" />
          Đang tải dịch vụ...
        </div>
      ) : services.length === 0 ? (
        <div className="text-sm italic text-green-200">
          Chưa có dịch vụ nào cho khu sân này. Bấm &ldquo;Thêm dịch vụ mới&rdquo; để tạo.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-green-600 bg-green-900/30">
          <table className="w-full text-left text-sm text-white">
            <thead className="bg-[#005e2e]/50 text-xs uppercase text-green-100">
              <tr>
                <th className="px-4 py-3">Dịch vụ</th>
                <th className="px-4 py-3">Giá</th>
                <th className="px-4 py-3">Trạng thái</th>
                <th className="px-4 py-3 text-right">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-green-600/50">
              {services.map((service) => (
                <tr key={service.id} className="hover:bg-green-800/40">
                  <td className="px-4 py-3">
                    <div className="font-medium">{service.name}</div>
                    {service.description && (
                      <div className="mt-1 text-xs text-green-200">{service.description}</div>
                    )}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {formatMoney(Number(service.price))}/{service.unit}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full border px-2.5 py-1 text-xs font-medium ${
                        service.status === "ACTIVE"
                          ? "border-green-400/40 bg-green-500/20 text-green-200"
                          : "border-slate-400/40 bg-slate-500/20 text-slate-200"
                      }`}
                    >
                      {service.status === "ACTIVE" ? "Đang hoạt động" : "Tạm ngưng"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => handleEdit(service)}
                        className="text-blue-300 transition hover:text-blue-100"
                        title="Sửa dịch vụ"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(service.id)}
                        className="text-red-300 transition hover:text-red-100"
                        title="Xóa dịch vụ"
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
      )}

      {/* ═══════════ MODAL: THÊM / SỬA DỊCH VỤ ═══════════ */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[1050] flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
          <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/20 bg-gradient-to-b from-[#004f27] to-[#00361a] shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/15 bg-[#004f27]/95 px-6 py-4 backdrop-blur-md">
              <div>
                <h4 className="text-lg font-bold text-white">
                  {editingService ? "Chỉnh sửa dịch vụ" : "Thêm dịch vụ mới"}
                </h4>
                <p className="text-xs text-green-200">
                  Nhập thông tin dịch vụ đi kèm để khách đặt trước hoặc thêm khi chốt hóa đơn.
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 text-white/70 transition hover:bg-white/10 hover:text-white"
                aria-label="Đóng"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              <div className="flex flex-col gap-2">
                <label htmlFor="service-name" className="text-sm font-medium text-green-100">
                  Tên dịch vụ
                </label>
                <input
                  id="service-name"
                  value={formData.name}
                  onChange={(event) => setFormData({ ...formData, name: event.target.value })}
                  className={fieldClass}
                  placeholder="Ví dụ: Nước suối, Thuê áo tập, Thuê trọng tài..."
                  required
                />
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="service-description" className="text-sm font-medium text-green-100">
                  Mô tả dịch vụ
                </label>
                <textarea
                  id="service-description"
                  rows={3}
                  value={formData.description ?? ""}
                  onChange={(event) => setFormData({ ...formData, description: event.target.value })}
                  className={fieldClass}
                  placeholder="Mô tả chi tiết dịch vụ..."
                />
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="service-price" className="text-sm font-medium text-green-100">
                  Đơn giá (VNĐ)
                </label>
                <input
                  id="service-price"
                  type="number"
                  min={1}
                  value={formData.price}
                  onChange={(event) => setFormData({ ...formData, price: Number(event.target.value) })}
                  className={fieldClass}
                  placeholder="Nhập đơn giá"
                  required
                />
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="service-unit" className="text-sm font-medium text-green-100">
                  Đơn vị tính
                </label>
                <input
                  id="service-unit"
                  value={formData.unit}
                  onChange={(event) => setFormData({ ...formData, unit: event.target.value })}
                  className={fieldClass}
                  placeholder="Ví dụ: Chai, Lần, Trận, Bộ..."
                  required
                />
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="service-status" className="text-sm font-medium text-green-100">
                  Trạng thái
                </label>
                <select
                  id="service-status"
                  value={formData.status}
                  onChange={(event) => setFormData({ ...formData, status: event.target.value })}
                  className={fieldClass}
                >
                  <option className="bg-white text-slate-900" value="ACTIVE">
                    Đang hoạt động
                  </option>
                  <option className="bg-white text-slate-900" value="INACTIVE">
                    Tạm ngưng
                  </option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-white/15 pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/20 px-5 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  <X className="h-4 w-4" />
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-emerald-600 px-6 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {saving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : editingService ? (
                    <Save className="h-4 w-4" />
                  ) : (
                    <Plus className="h-4 w-4" />
                  )}
                  {editingService ? "Lưu thay đổi" : "Thêm dịch vụ"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
