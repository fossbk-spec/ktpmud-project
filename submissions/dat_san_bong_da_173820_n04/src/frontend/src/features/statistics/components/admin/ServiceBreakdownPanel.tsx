import { PackageCheck } from "lucide-react";

import type { ServiceRevenueBreakdownDto } from "../../types/statistics.types";
import { formatCurrency } from "../../utils/statistics.utils";

interface ServiceBreakdownPanelProps {
  serviceBreakdown: ServiceRevenueBreakdownDto[];
  isLoading: boolean;
}

export function ServiceBreakdownPanel({
  serviceBreakdown,
  isLoading,
}: ServiceBreakdownPanelProps) {
  if (isLoading) {
    return (
      <div className="h-72 w-full animate-pulse rounded-2xl border border-white/10 bg-white/5 p-6">
        <div className="h-5 w-52 rounded bg-white/10" />
        <div className="mt-6 space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-10 rounded-xl bg-white/10" />
          ))}
        </div>
      </div>
    );
  }

  const maxRevenue = Math.max(
    ...serviceBreakdown.map((item) => item.revenue),
    1,
  );
  const totalServiceRevenue = serviceBreakdown.reduce(
    (sum, item) => sum + item.revenue,
    0,
  );

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-6 shadow-xl">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-white">
            Thống kê doanh thu theo dịch vụ
          </h3>
          <p className="text-xs text-white/60">
            Số lượng bán ra và doanh thu từng dịch vụ đi kèm
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300/25 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-100">
          <PackageCheck size={14} />
          <span>{formatCurrency(totalServiceRevenue)}</span>
        </div>
      </div>

      {serviceBreakdown.length === 0 ? (
        <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-white/20 text-sm text-white/55">
          Chưa có dữ liệu dịch vụ đi kèm cho các đơn đã xác nhận
        </div>
      ) : (
        <div className="space-y-3.5">
          {serviceBreakdown.map((item) => {
            const widthPct = Math.max(6, Math.round((item.revenue / maxRevenue) * 100));
            return (
              <div
                key={`${item.serviceId}-${item.serviceName}`}
                className="rounded-xl border border-white/10 bg-[#005E2E]/30 px-4 py-3"
              >
                <div className="flex items-center justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-white">
                      {item.serviceName}
                    </p>
                    <p className="mt-0.5 text-xs text-white/65">
                      Đã bán:{" "}
                      <span className="font-semibold text-emerald-200">
                        {item.quantitySold} {item.unit}
                      </span>
                    </p>
                  </div>
                  <span className="shrink-0 text-sm font-bold text-amber-200">
                    {formatCurrency(item.revenue)}
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-black/25">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all duration-300"
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
