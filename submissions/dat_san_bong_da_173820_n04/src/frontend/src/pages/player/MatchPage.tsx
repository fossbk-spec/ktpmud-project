import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PlusCircle, Search, SlidersHorizontal, Sparkles } from "lucide-react";
import { PlayerNavBar } from "../../layouts/player/PlayerNavBar";
import { useAuthContext } from "../../features/auth/hooks/useAuthContext";
import { getVenues } from "@/features/venue/api/venueApi";
import type { VenueResponseDTO } from "@/features/venue/types/venue.types";
import {
  COST_SPLIT_LABELS,
  CreateMatchPostModal,
  MatchPostCard,
  SKILL_LEVEL_LABELS,
  TEAM_SIZE_LABELS,
  getInitials,
  getMatchPosts,
  type MatchPost,
  type MatchPostComment,
  type MatchPostCostSplit,
  type MatchPostSkillLevel,
  type MatchPostTeamSize,
} from "../../features/matchmaking";

export function MatchPage() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuthContext();

  const [posts, setPosts] = useState<MatchPost[]>([]);
  const [venues, setVenues] = useState<VenueResponseDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [teamSize, setTeamSize] = useState<MatchPostTeamSize | "">("");
  const [skillLevel, setSkillLevel] = useState<MatchPostSkillLevel | "">("");
  const [costSplit, setCostSplit] = useState<MatchPostCostSplit | "">("");
  const [onlyOpen, setOnlyOpen] = useState(false);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const currentUserId = user?.userId ? Number(user.userId) : null;

  const loadPosts = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMsg(null);
      const data = await getMatchPosts({
        teamSize,
        skillLevel,
        costSplit,
        status: onlyOpen ? "OPEN" : "",
        q: searchTerm,
      });
      setPosts(data);
    } catch {
      setErrorMsg("Không thể tải bảng tin ghép kèo. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  }, [teamSize, skillLevel, costSplit, onlyOpen, searchTerm]);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  useEffect(() => {
    getVenues()
      .then((data) => setVenues(data))
      .catch(() => {
        // Fallback to custom venue input if venues fail to load
      });
  }, []);

  const handleComposerClick = () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    setIsCreateModalOpen(true);
  };

  const handlePostCreated = (newPost: MatchPost) => {
    setPosts((prev) => [newPost, ...prev]);
  };

  const handlePostUpdated = (updated: MatchPost) => {
    setPosts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
  };

  const handlePostDeleted = (postId: number) => {
    setPosts((prev) => prev.filter((p) => p.id !== postId));
  };

  const handleCommentAdded = (postId: number, comment: MatchPostComment) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId ? { ...p, comments: [...p.comments, comment] } : p,
      ),
    );
  };

  const handleResetFilters = () => {
    setSearchTerm("");
    setTeamSize("");
    setSkillLevel("");
    setCostSplit("");
    setOnlyOpen(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#005E2E] to-[#29721D]">
      <PlayerNavBar />

      {/* Hero Header */}
      <section className="border-b border-white/10 bg-[#005E2E]/40 py-7 text-white shadow-sm">
        <div className="mx-auto max-w-3xl px-4">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-semibold text-emerald-100">
            <Sparkles size={13} />
            Bảng tin giao hữu bóng đá Hà Nội
          </span>
          <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight sm:text-3xl">
            Ghép Kèo Bóng Đá
          </h1>
          <p className="mt-1 text-sm text-white/85">
            Đăng bài tìm đối nhanh chóng như Facebook, xem rõ sân bãi, trình độ, chia tiền và liên hệ chốt kèo ngay.
          </p>
        </div>
      </section>

      {/* Facebook-style Feed Container */}
      <main className="mx-auto max-w-3xl space-y-5 px-4 py-6">
        {/* Composer Box ("Bạn đang nghĩ gì?") */}
        <section
          aria-label="Đăng bài tìm kèo"
          className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
        >
          <div className="flex items-center gap-3">
            <div
              aria-hidden="true"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#005E2E] text-sm font-extrabold text-white"
            >
              {isAuthenticated && user?.username ? getInitials(user.username) : "SB"}
            </div>
            <button
              type="button"
              onClick={handleComposerClick}
              className="flex-1 rounded-full border border-slate-200 bg-slate-100 px-4 py-2.5 text-left text-sm text-slate-600 transition hover:bg-slate-200/70"
            >
              {isAuthenticated
                ? `${user?.username || "Bạn"} ơi, đội bạn muốn tìm đối lúc nào?`
                : "Đăng nhập để đăng bài tìm kèo cho đội của bạn..."}
            </button>
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
            <p className="text-xs text-slate-500">
              {isAuthenticated
                ? "Ai cũng có thể đăng bài tìm đối ngay lập tức."
                : "Bạn cần đăng nhập để đăng bài hoặc bình luận nhận kèo."}
            </p>
            <button
              type="button"
              onClick={handleComposerClick}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#005E2E] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#004a24]"
            >
              <PlusCircle size={15} />
              {isAuthenticated ? "Đăng bài tìm kèo" : "Đăng nhập để đăng bài"}
            </button>
          </div>
        </section>

        {/* Search & Quick Filters */}
        <section
          aria-label="Tìm kiếm và bộ lọc"
          className="space-y-3 rounded-2xl border border-white/15 bg-white/10 p-4 shadow-sm backdrop-blur-sm"
        >
          <div className="flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-3.5 py-2 focus-within:border-white focus-within:bg-white/15">
            <Search size={16} className="shrink-0 text-white/80" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Tìm theo tên đội, sân bóng, khu vực, khung giờ (hỗ trợ không dấu)..."
              aria-label="Tìm kiếm bài đăng tìm kèo"
              className="w-full bg-transparent text-sm text-white placeholder:text-white/70 outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1 text-xs font-bold text-white/90">
              <SlidersHorizontal size={14} />
              Lọc nhanh:
            </span>

            <select
              aria-label="Lọc theo loại sân"
              value={teamSize}
              onChange={(e) => setTeamSize(e.target.value as MatchPostTeamSize | "")}
              className="rounded-lg border border-white/30 bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-white outline-none focus:border-white"
            >
              <option className="bg-white text-slate-900" value="">Tất cả loại sân</option>
              {(Object.keys(TEAM_SIZE_LABELS) as MatchPostTeamSize[]).map((k) => (
                <option className="bg-white text-slate-900" key={k} value={k}>
                  {TEAM_SIZE_LABELS[k]}
                </option>
              ))}
            </select>

            <select
              aria-label="Lọc theo trình độ"
              value={skillLevel}
              onChange={(e) => setSkillLevel(e.target.value as MatchPostSkillLevel | "")}
              className="rounded-lg border border-white/30 bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-white outline-none focus:border-white"
            >
              <option className="bg-white text-slate-900" value="">Tất cả trình độ</option>
              {(Object.keys(SKILL_LEVEL_LABELS) as MatchPostSkillLevel[]).map((k) => (
                <option className="bg-white text-slate-900" key={k} value={k}>
                  {SKILL_LEVEL_LABELS[k]}
                </option>
              ))}
            </select>

            <select
              aria-label="Lọc theo chia tiền"
              value={costSplit}
              onChange={(e) => setCostSplit(e.target.value as MatchPostCostSplit | "")}
              className="rounded-lg border border-white/30 bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-white outline-none focus:border-white"
            >
              <option className="bg-white text-slate-900" value="">Mọi cách chia tiền</option>
              {(Object.keys(COST_SPLIT_LABELS) as MatchPostCostSplit[]).map((k) => (
                <option className="bg-white text-slate-900" key={k} value={k}>
                  {COST_SPLIT_LABELS[k]}
                </option>
              ))}
            </select>

            <label className="ml-auto inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white">
              <input
                type="checkbox"
                checked={onlyOpen}
                onChange={(e) => setOnlyOpen(e.target.checked)}
                className="accent-emerald-300"
              />
              Chỉ xem Đang tìm đối
            </label>
          </div>
        </section>

        {/* Feed Content */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="h-56 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div className="h-4 w-40 rounded bg-slate-200" />
                <div className="mt-4 h-3 w-full rounded bg-slate-100" />
                <div className="mt-2 h-3 w-3/4 rounded bg-slate-100" />
              </div>
            ))}
          </div>
        ) : errorMsg ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center">
            <p className="text-sm font-semibold text-rose-700">{errorMsg}</p>
            <button
              type="button"
              onClick={loadPosts}
              className="mt-3 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700"
            >
              Thử lại
            </button>
          </div>
        ) : posts.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
            <p className="text-base font-bold text-slate-800">
              Không tìm thấy bài đăng tìm kèo nào phù hợp
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Hãy thử bỏ bớt bộ lọc hoặc tự đăng bài tìm đối mới cho đội của bạn.
            </p>
            <div className="mt-4 flex justify-center gap-3">
              <button
                type="button"
                onClick={handleResetFilters}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Xóa bộ lọc
              </button>
              <button
                type="button"
                onClick={handleComposerClick}
                className="rounded-xl bg-[#005E2E] px-4 py-2 text-xs font-bold text-white hover:bg-[#004a24]"
              >
                Đăng bài mới
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {posts.map((post) => (
              <MatchPostCard
                key={post.id}
                post={post}
                currentUserId={currentUserId}
                isAuthenticated={isAuthenticated}
                onPostUpdated={handlePostUpdated}
                onPostDeleted={handlePostDeleted}
                onCommentAdded={handleCommentAdded}
              />
            ))}
          </div>
        )}
      </main>

      <CreateMatchPostModal
        isOpen={isCreateModalOpen}
        venues={venues}
        defaultAuthorName={user?.username || ""}
        onClose={() => setIsCreateModalOpen(false)}
        onCreated={handlePostCreated}
      />
    </div>
  );
}
