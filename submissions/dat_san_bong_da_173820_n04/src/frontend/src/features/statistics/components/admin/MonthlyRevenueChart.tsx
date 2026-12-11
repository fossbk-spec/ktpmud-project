import { useState } from "react";

import type { MonthlyRevenueDto } from "../../types/statistics.types";
import { formatCurrency } from "../../utils/statistics.utils";

interface MonthlyRevenueChartProps {
  monthlyRevenue: MonthlyRevenueDto[];
  isLoading: boolean;
}

export function MonthlyRevenueChart({
  monthlyRevenue,
  isLoading,
}: MonthlyRevenueChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  if (isLoading) {
    return (
      <div className="h-80 w-full animate-pulse rounded-2xl border border-white/10 bg-white/5 p-6">
        <div className="h-5 w-64 rounded bg-white/10" />
        <div className="mt-8 flex h-48 items-end gap-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="w-full rounded-t-xl bg-white/10"
              style={{ height: `${30 + index * 15}%` }}
            />
          ))}
        </div>
      </div>
    );
  }

  const maxTotal = Math.max(
    ...monthlyRevenue.map((item) => item.totalRevenue),
    1,
  );

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-6 shadow-xl">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-base font-bold text-white">
            Tổng doanh thu khu sân qua các tháng
          </h3>
          <p className="text-xs text-white/60">
            So sánh doanh thu tiền sân, dịch vụ đi kèm và tổng doanh thu theo tháng
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-white/80">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-emerald-400" />
            Tiền sân
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-amber-400" />
            Dịch vụ đi kèm
          </span>
        </div>
      </div>

      {monthlyRevenue.length === 0 ? (
        <div className="mt-5 flex h-48 items-center justify-center rounded-xl border border-dashed border-white/20 text-sm text-white/55">
          Chưa có dữ liệu doanh thu theo tháng
        </div>
      ) : (
        <>
          <div className="relative mt-8 flex h-48 items-end gap-4 border-b border-white/10 px-2 pb-2">
            {monthlyRevenue.map((item, index) => {
              const totalPct = (item.totalRevenue / maxTotal) * 100;
              const pitchPctOfBar =
                item.totalRevenue > 0
                  ? (item.pitchRevenue / item.totalRevenue) * 100
                  : 100;
              const servicePctOfBar =
                item.totalRevenue > 0
                  ? (item.serviceRevenue / item.totalRevenue) * 100
                  : 0;
              const isHovered = hoveredIndex === index;

              return (
                <div
                  key={item.month}
                  className="group relative flex h-full flex-1 flex-col items-center justify-end cursor-pointer"
                  onMouseEnter={() => setHoveredIndex(index)}
                  onMouseLeave={() => setHoveredIndex(null)}
                >
                  {isHovered ? (
                    <div className="absolute -top-16 z-20 min-w-[160px] rounded-lg border border-white/15 bg-zinc-900 px-3 py-2 text-center shadow-xl">
                      <p className="text-[11px] font-semibold text-white/70">
                        {item.label} ({item.bookingCount} đơn)
                      </p>
                      <p className="text-xs font-bold text-white">
                        Tổng: {formatCurrency(item.totalRevenue)}
                      </p>
                      <p className="text-[10px] text-emerald-300">
                        Sân: {formatCurrency(item.pitchRevenue)}
                      </p>
                      <p className="text-[10px] text-amber-300">
                        DV: {formatCurrency(item.serviceRevenue)}
                      </p>
                    </div>
                  ) : null}

                  <div
                    className="flex w-full max-w-[68px] flex-col-reverse overflow-hidden rounded-t-xl shadow-md transition-transform group-hover:scale-x-105"
                    style={{ height: `${Math.max(totalPct, 8)}%` }}
                  >
                    <div
                      className="w-full bg-emerald-500 transition-all"
                      style={{ height: `${pitchPctOfBar}%` }}
                    />
                    {servicePctOfBar > 0 ? (
                      <div
                        className="w-full bg-amber-400 transition-all"
                        style={{ height: `${servicePctOfBar}%` }}
                      />
                    ) : null}
                  </div>

                  <span className="absolute -bottom-7 text-[11px] font-semibold text-white/70 group-hover:text-white">
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="mt-10 overflow-x-auto rounded-xl border border-white/10 bg-[#005E2E]/25">
            <table className="w-full text-left text-xs text-white/85">
              <thead>
                <tr className="border-b border-white/10 bg-black/15 text-white/70">
                  <th className="px-4 py-2.5 font-semibold">Tháng</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Số đơn</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Tiền sân</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Dịch vụ</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Tổng doanh thu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {monthlyRevenue.map((row) => (
                  <tr key={row.month} className="hover:bg-white/5">
                    <td className="px-4 py-2.5 font-semibold text-white">
                      {row.label}
                    </td>
                    <td className="px-4 py-2.5 text-right">{row.bookingCount}</td>
                    <td className="px-4 py-2.5 text-right text-emerald-200">
                      {formatCurrency(row.pitchRevenue)}
                    </td>
                    <td className="px-4 py-2.5 text-right text-amber-200">
                      {formatCurrency(row.serviceRevenue)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-bold text-white">
                      {formatCurrency(row.totalRevenue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
