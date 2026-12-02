import {
  ArrowLeft,
  BellRing,
  ChevronRight,
  ShieldCheck,
  UserRound,
  Volleyball,
  type LucideIcon,
} from "lucide-react";
import { useEffect } from "react";
import { useLocation, useSearchParams } from "react-router-dom";

import { ProfileTab } from "../../features/account/components/admin/ProfileTab";
import { NotificationTab } from "../../features/account/components/admin/NotificationTab";
import { SecurityTab } from "../../features/account/components/admin/SecurityTab";
import { PitchManagementTab } from "../../features/venue/components/admin/PitchManagementTab";
import { useVenueContext as useFacilityContext } from "../../features/venue/hooks/useVenueContext";

type SettingsTabId =
  | "pitch-management"
  | "profile"
  | "security"
  | "notifications";

interface SettingsTabItem {
  id: SettingsTabId;
  label: string;
  icon: LucideIcon;
  helperText: string;
  accentClass: string;
}

const VALID_TABS: SettingsTabId[] = [
  "pitch-management",
  "profile",
  "security",
  "notifications",
];

function isValidTab(value: string | null): value is SettingsTabId {
  return value !== null && VALID_TABS.includes(value as SettingsTabId);
}

const settingsTabs: SettingsTabItem[] = [
  {
    id: "pitch-management",
    label: "Quản lý Sân bóng",
    icon: Volleyball,
    helperText: "Thiết lập khu sân, sân con, bảng giá theo ca và dịch vụ đi kèm",
    accentClass: "from-emerald-500/25 to-lime-500/15 text-[#84e30f]",
  },
  {
    id: "profile",
    label: "Thông tin cá nhân",
    icon: UserRound,
    helperText: "Cập nhật hồ sơ chủ sân, số điện thoại và thông tin liên hệ",
    accentClass: "from-sky-500/25 to-emerald-500/15 text-sky-300",
  },
  {
    id: "security",
    label: "Bảo mật",
    icon: ShieldCheck,
    helperText: "Đổi mật khẩu định kỳ và tăng cường bảo vệ tài khoản",
    accentClass: "from-amber-500/25 to-emerald-500/15 text-amber-300",
  },
  {
    id: "notifications",
    label: "Thông báo",
    icon: BellRing,
    helperText: "Bật/tắt kênh thông báo đơn đặt sân và biến động hệ thống",
    accentClass: "from-purple-500/25 to-emerald-500/15 text-purple-300",
  },
];

export function SettingsPage() {
  const { selectedVenue: selectedFacility } = useFacilityContext();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const tabParam = searchParams.get("tab");
  const activeTab: SettingsTabId | null = isValidTab(tabParam) ? tabParam : null;

  useEffect(() => {
    const stateTab = (location.state as { tab?: string } | null)?.tab ?? null;
    if (!tabParam && isValidTab(stateTab)) {
      setSearchParams({ tab: stateTab }, { replace: true });
    }
  }, [location.state, tabParam, setSearchParams]);

  const activeTabMeta = settingsTabs.find((t) => t.id === activeTab) ?? null;

  const renderActiveTab = () => {
    switch (activeTab) {
      case "pitch-management":
        return <PitchManagementTab />;
      case "profile":
        return <ProfileTab />;
      case "security":
        return <SecurityTab />;
      case "notifications":
        return <NotificationTab />;
      default:
        return null;
    }
  };

  return (
    <section className="space-y-6">
      <header className="rounded-2xl border border-white/15 bg-gradient-to-r from-[#0f5d30] to-[#1f7a3d] px-6 py-5 shadow-[0_12px_24px_-16px_rgba(0,0,0,0.55)]">
        <h2 className="text-xl font-semibold text-white">
          Cài đặt &amp; Ngân hàng - {selectedFacility?.name ?? "Tất cả khu sân"}
        </h2>
        <p className="mt-1 text-sm text-white/80">
          {activeTabMeta
            ? activeTabMeta.helperText
            : "Chọn một mục bên dưới để cấu hình khu sân, hồ sơ chủ sân, bảo mật và thông báo."}
        </p>
      </header>

      {activeTab === null ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {settingsTabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSearchParams({ tab: tab.id })}
                className="group flex flex-col justify-between rounded-2xl border border-white/15 bg-[#005E2E]/45 p-6 text-left shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:border-[#84e30f]/50 hover:bg-[#005E2E]/65 hover:shadow-[0_14px_30px_-14px_rgba(132,227,15,0.28)]"
              >
                <div className="flex items-start justify-between gap-4">
                  <span
                    className={`inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-gradient-to-br ${tab.accentClass} transition-transform duration-200 group-hover:scale-105`}
                  >
                    <Icon size={28} />
                  </span>
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/60 transition group-hover:border-[#84e30f]/40 group-hover:bg-[#84e30f]/15 group-hover:text-[#84e30f]">
                    <ChevronRight size={18} />
                  </span>
                </div>

                <div className="mt-5">
                  <h3 className="text-lg font-bold text-white group-hover:text-[#b7f75e] transition-colors">
                    {tab.label}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-white/75">
                    {tab.helperText}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="space-y-4">
          <div>
            <button
              type="button"
              onClick={() => setSearchParams({})}
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-[#005E2E]/50 px-4 py-2.5 text-sm font-semibold text-white transition hover:border-[#84e30f]/50 hover:bg-[#005E2E]/80"
            >
              <ArrowLeft size={16} />
              ← Quay lại Cài đặt &amp; Ngân hàng
            </button>
          </div>

          <div className="rounded-2xl border border-white/15 bg-[#005E2E]/40 p-5 lg:p-7 shadow-lg">
            {renderActiveTab()}
          </div>
        </div>
      )}
    </section>
  );
}
