import { useState, useRef, useEffect, useContext } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { CircleUserRound, LayoutDashboard, Menu, X } from "lucide-react";
import logoImage from "../../assets/icons/soccer-booker-logo.svg";
import { logoutUser } from "../../features/auth/api/authApi";
import { AuthContext } from "../../features/auth/model/AuthContext";
import { LogoutConfirmModal } from "../../shared/components/LogoutConfirmModal";
import { NotificationDropdown } from "../../shared/components/NotificationDropdown";

export function PlayerNavBar() {
  const navigate = useNavigate();
  const location = useLocation();
  const authContext = useContext(AuthContext);
  const user = authContext?.user ?? null;
  const isAuthenticated = authContext?.isAuthenticated ?? false;
  const logout = authContext?.logout ?? (() => {});
  const checkAuth = authContext?.checkAuth;
  const isOwnerOrAdmin = user?.role === "PITCH_OWNER" || user?.role === "ADMIN";
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [prevAvatar, setPrevAvatar] = useState(user?.avatar);
  const [hasAvatarError, setHasAvatarError] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  if (user?.avatar !== prevAvatar) {
    setPrevAvatar(user?.avatar);
    setHasAvatarError(false);
  }

  // Gọi checkAuth khi component mount để luôn đồng bộ trạng thái từ server (Nhặt từ HEAD)
  useEffect(() => {
    if (typeof checkAuth === "function") {
      checkAuth();
    }
  }, [checkAuth]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const navItems = [
    { label: "Trang chủ", path: "/" },
    { label: "Đặt sân", path: "/booking" },
    { label: "Ghép kèo", path: "/match" },
    { label: "Hồ sơ", path: "/profile" },
  ];

  return (
    <header className="relative z-[9999] border-b border-white/15 bg-[#005E2E]/80 backdrop-blur">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-5 px-6 py-4">
        <div className="flex items-center gap-3">
          <img
            src={logoImage}
            alt="logo"
            className="h-10 w-auto object-contain"
          />
          <div>
            <p className="text-xs font-medium text-white/80">Nhóm 04 – KTPMUD</p>
            <p
              className="text-4xl leading-none tracking-widest text-white"
              style={{ fontFamily: '"Jersey 10", sans-serif' }}
            >
              SOCCER BOOKER
            </p>
          </div>
        </div>

        <nav className="hidden items-center gap-8 text-lg font-semibold lg:flex">
          {navItems.map((item) => (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`transition ${location.pathname === item.path
                ? "text-[#84e30f]"
                : "text-white hover:text-white/75"
                }`}
            >
              {item.label}
            </button>
          ))}
          {isOwnerOrAdmin && (
            <button
              type="button"
              onClick={() => navigate("/admin")}
              className="inline-flex items-center gap-2 rounded-xl bg-[#84e30f] px-4 py-1.5 text-sm font-extrabold text-[#03150c] shadow-md transition hover:bg-[#99f029]"
            >
              <LayoutDashboard size={16} />
              Quản lý sân
            </button>
          )}
        </nav>

        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <div className="relative flex items-center gap-3" ref={dropdownRef}>
              <span className="hidden text-sm font-semibold text-white sm:inline-block">
                {user?.username}
              </span>
              <button
                type="button"
                onClick={() => setIsDropdownOpen((prev) => !prev)}
                className="inline-flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-white/25 bg-white/10 text-white transition hover:bg-white/20 focus:outline-none"
                aria-label="Menu tài khoản"
              >
                {user?.avatar && !hasAvatarError ? (
                  <img
                    src={user.avatar}
                    alt={user.username || "Avatar"}
                    className="h-full w-full object-cover"
                    onError={() => setHasAvatarError(true)}
                  />
                ) : (
                  <CircleUserRound size={22} />
                )}
              </button>

              {isDropdownOpen && (
                <div className="absolute right-0 top-12 z-[999] w-48 rounded-lg border border-white/15 bg-[#005E2E] p-2 shadow-lg">
                  <button
                    type="button"
                    onClick={() => {
                      setIsDropdownOpen(false);
                      navigate("/profile", { state: { tab: "profile" } });
                    }}
                    className="w-full rounded-md px-4 py-2 text-left text-sm font-medium text-white hover:bg-white/10 transition"
                  >
                    Hồ sơ cá nhân
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsDropdownOpen(false);
                      navigate("/profile", { state: { tab: "history" } });
                    }}
                    className="w-full rounded-md px-4 py-2 text-left text-sm font-medium text-white hover:bg-white/10 transition"
                  >
                    Lịch sử đặt sân
                  </button>
                  {isOwnerOrAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsDropdownOpen(false);
                        navigate("/admin");
                      }}
                      className="w-full rounded-md px-4 py-2 text-left text-sm font-semibold text-emerald-300 hover:bg-white/10 transition"
                    >
                      Quản lý sân
                    </button>
                  )}
                  <div className="my-1 border-t border-white/10" />
                  <button
                    type="button"
                    onClick={() => {
                      setIsDropdownOpen(false);
                      setIsLogoutModalOpen(true);
                    }}
                    className="w-full rounded-md px-4 py-2 text-left text-sm font-medium text-rose-300 hover:bg-rose-500/20 transition"
                  >
                    Đăng xuất
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="inline-flex items-center rounded-md bg-[#29721D] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#225f19]"
            >
              Đăng nhập
            </button>
          )}

          {isAuthenticated ? (
            <NotificationDropdown
              buttonClassName="border-white/25 bg-white/10 hover:bg-white/20"
              panelClassName="bg-[#005E2E]"
            />
          ) : null}

          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/25 bg-white/10 text-white transition hover:bg-white/20 lg:hidden"
            aria-label={isMobileMenuOpen ? "Đóng menu điều hướng" : "Mở menu điều hướng"}
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {isMobileMenuOpen && (
        <nav
          aria-label="Menu điều hướng di động"
          className="border-t border-white/15 bg-[#005E2E] px-6 py-3 lg:hidden"
        >
          <div className="flex flex-col gap-1">
            {navItems.map((item) => (
              <button
                key={item.path}
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  navigate(item.path);
                }}
                className={`rounded-lg px-3 py-2 text-left text-base font-semibold transition ${
                  location.pathname === item.path
                    ? "bg-white/15 text-[#84e30f]"
                    : "text-white hover:bg-white/10"
                }`}
              >
                {item.label}
              </button>
            ))}
            {isOwnerOrAdmin && (
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  navigate("/admin");
                }}
                className="mt-1 flex items-center gap-2 rounded-lg bg-[#84e30f] px-3 py-2 text-left text-base font-extrabold text-[#03150c] transition hover:bg-[#99f029]"
              >
                <LayoutDashboard size={18} />
                Quản lý sân
              </button>
            )}
          </div>
        </nav>
      )}

      <LogoutConfirmModal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        onConfirm={async () => {
          setIsLoggingOut(true);
          try {
            await logoutUser();
          } catch (err) {
            console.error("Backend logout failed:", err);
          } finally {
            setIsLoggingOut(false);
            setIsLogoutModalOpen(false);
            logout();
            navigate("/");
          }
        }}
        isLoading={isLoggingOut}
      />
    </header>
  );
}
