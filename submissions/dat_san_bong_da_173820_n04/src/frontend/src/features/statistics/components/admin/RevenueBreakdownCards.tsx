import { Banknote, Coffee, Landmark } from "lucide-react";

import type { DashboardStatsResponse } from "../../types/statistics.types";
import { formatCurrency } from "../../utils/statistics.utils";

interface RevenueBreakdownCardsProps {
  stats: DashboardStatsResponse | null;
  isLoading: boolean;
}

export function RevenueBreakdownCards({
  stats,
  isLoading,
}: RevenueBreakdownCardsProps) {
  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="h-[116px] animate-pulse rounded-2xl border border-white/15 bg-[#005E2E]/45 p-5"
          >
            <div className="h-4 w-28 rounded bg-white/12" />
            <div className="mt-4 h-7 w-36 rounded bg-white/12" />
          </div>
        ))}
      </div>
    );
  }

  if (!stats) {
    return null;
  }

  const totalRevenue = stats.totalRevenue ?? 0;
  const serviceRevenue = stats.serviceRevenue ?? 0;
  const pitchRevenue =
    stats.pitchRevenue ?? Math.max(0, totalRevenue - serviceRevenue);

  const pitchShare =
    totalRevenue > 0 ? Math.round((pitchRevenue / totalRevenue) * 100) : 0;
  const serviceShare =
    totalRevenue > 0 ? Math.max(0, 100 - pitchShare) : 0;

  const cards = [
    {
      title: "Tổng doanh thu",
      value: formatCurrency(totalRevenue),
      subtitle: "Tiền sân + Dịch vụ đi kèm",
      icon: Landmark,
      accentClass: "text-white",
      badgeClass: "bg-white/15 text-white",
    },
    {
      title: "Doanh thu tiền sân",
      value: formatCurrency(pitchRevenue),
      subtitle: `Chiếm ${pitchShare}% tổng doanh thu`,
      icon: Banknote,
      accentClass: "text-emerald-300",
      badgeClass: "bg-emerald-500/20 text-emerald-200",
    },
    {
      title: "Doanh thu dịch vụ đi kèm",
      value: formatCurrency(serviceRevenue),
      subtitle: `Chiếm ${serviceShare}% tổng doanh thu`,
      icon: Coffee,
      accentClass: "text-amber-200",
      badgeClass: "bg-amber-500/20 text-amber-100",
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <article
            key={card.title}
            className="rounded-2xl border border-white/15 bg-[#005E2E]/45 p-5 shadow-[0_12px_28px_-16px_rgba(0,0,0,0.55)]"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-white/75">{card.title}</p>
                <p className={`mt-2 text-2xl font-bold ${card.accentClass}`}>
                  {card.value}
                </p>
              </div>
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white/90">
                <Icon size={20} />
              </div>
            </div>
            <span
              className={`mt-3 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${card.badgeClass}`}
            >
              {card.subtitle}
            </span>
          </article>
        );
      })}
    </div>
  );
}
