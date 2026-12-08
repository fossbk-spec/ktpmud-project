import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Loader2,
  MessageSquare,
  RefreshCw,
  Send,
  Star,
  ThumbsUp,
} from "lucide-react";
import { toast } from "react-toastify";

import { getAdminFeedback, replyPitchComment } from "@/features/venue/api/venueApi";
import { useVenueContext } from "@/features/venue/hooks/useVenueContext";
import { ALL_FACILITIES_ID } from "@/features/venue/model/VenueContext";
import type {
  AdminFeedbackCommentItem,
  AdminFeedbackResponse,
  AdminFeedbackReviewItem,
} from "@/features/venue/types/venue.types";
import { getApiErrorMessage } from "@/shared/utils/apiError";

type FeedbackTab = "reviews" | "comments";

const STAR_FILTERS: Array<{ label: string; value: number | "all" }> = [
  { label: "Tất cả", value: "all" },
  { label: "5★", value: 5 },
  { label: "4★", value: 4 },
  { label: "3★", value: 3 },
  { label: "2★", value: 2 },
  { label: "1★", value: 1 },
];

function formatDateVi(value?: string | null): string {
  if (!value) return "—";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function normalizeReview(raw: AdminFeedbackReviewItem): AdminFeedbackReviewItem {
  const rec = raw as unknown as Record<string, unknown>;
  return {
    id: Number(rec.id ?? rec.reviewId ?? rec.review_id ?? 0),
    pitchId: Number(rec.pitchId ?? rec.pitch_id ?? 0),
    pitchName: String(rec.pitchName ?? rec.pitch_name ?? "Sân bóng"),
    venueId: rec.venueId !== undefined ? Number(rec.venueId) : undefined,
    venueName: (rec.venueName ?? rec.venue_name) as string | undefined,
    reviewerName: String(
      rec.reviewerName ?? rec.clientName ?? rec.client_name ?? "Khách hàng",
    ),
    bookingCode: (rec.bookingCode ?? rec.booking_code ?? null) as string | null,
    rating: Number(rec.rating ?? 5),
    comment: (rec.comment ?? rec.content ?? null) as string | null,
    createdAt: String(rec.createdAt ?? rec.created_at ?? ""),
  };
}

function normalizeComment(raw: AdminFeedbackCommentItem): AdminFeedbackCommentItem {
  const rec = raw as unknown as Record<string, unknown>;
  return {
    id: Number(rec.id ?? rec.commentId ?? rec.comment_id ?? 0),
    pitchId: Number(rec.pitchId ?? rec.pitch_id ?? rec.target_id ?? 0),
    pitchName: String(rec.pitchName ?? rec.pitch_name ?? "Sân bóng"),
    venueId: rec.venueId !== undefined ? Number(rec.venueId) : undefined,
    venueName: (rec.venueName ?? rec.venue_name) as string | undefined,
    authorName: String(rec.authorName ?? rec.author_name ?? "Người dùng"),
    authorRole: (rec.authorRole ?? rec.author_role ?? null) as string | null,
    content: String(rec.content ?? ""),
    createdAt: String(rec.createdAt ?? rec.created_at ?? ""),
  };
}

export function AdminFeedbackPage() {
  const { selectedVenueId, selectedVenue } = useVenueContext();
  const [activeTab, setActiveTab] = useState<FeedbackTab>("reviews");
  const [starFilter, setStarFilter] = useState<number | "all">("all");
  const [feedback, setFeedback] = useState<AdminFeedbackResponse>({
    summary: { averageRating: 0, totalReviews: 0, totalComments: 0 },
    reviews: [],
    comments: [],
  });
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [replyDrafts, setReplyDrafts] = useState<Record<number, string>>({});
  const [sendingReplyId, setSendingReplyId] = useState<number | null>(null);

  const isAllFacilitiesSelected =
    selectedVenueId === ALL_FACILITIES_ID || selectedVenueId === "all";

  const loadFeedback = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const venueParam = isAllFacilitiesSelected ? undefined : selectedVenueId;
      const res = await getAdminFeedback(venueParam);
      setFeedback({
        summary: {
          averageRating: Number(res?.summary?.averageRating ?? 0),
          totalReviews: Number(res?.summary?.totalReviews ?? 0),
          totalComments: Number(res?.summary?.totalComments ?? 0),
        },
        reviews: Array.isArray(res?.reviews) ? res.reviews.map(normalizeReview) : [],
        comments: Array.isArray(res?.comments) ? res.comments.map(normalizeComment) : [],
      });
    } catch (err) {
      setErrorMessage(
        getApiErrorMessage(err, "Không thể tải danh sách đánh giá và bình luận."),
      );
    } finally {
      setIsLoading(false);
    }
  }, [isAllFacilitiesSelected, selectedVenueId]);

  useEffect(() => {
    void loadFeedback();
  }, [loadFeedback]);

  const filteredReviews = useMemo(() => {
    if (starFilter === "all") return feedback.reviews;
    return feedback.reviews.filter((r) => Math.round(r.rating) === starFilter);
  }, [feedback.reviews, starFilter]);

  const handleReplySubmit = async (
    event: FormEvent<HTMLFormElement>,
    comment: AdminFeedbackCommentItem,
  ) => {
    event.preventDefault();
    const content = (replyDrafts[comment.id] ?? "").trim();
    if (!content) return;

    setSendingReplyId(comment.id);
    try {
      await replyPitchComment(comment.pitchId, content);
      setReplyDrafts((prev) => ({ ...prev, [comment.id]: "" }));
      toast.success("Đã gửi phản hồi bình luận!");
      await loadFeedback();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Không thể gửi phản hồi."));
    } finally {
      setSendingReplyId(null);
    }
  };

  return (
    <section className="space-y-5">
      <header className="flex flex-col gap-3 rounded-2xl border border-white/20 bg-gradient-to-r from-[#0f5d30] to-[#1f7a3d] px-5 py-4 shadow-[0_12px_24px_-16px_rgba(0,0,0,0.55)] sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-white">
            Đánh giá &amp; Phản hồi khách hàng
          </h2>
          <p className="mt-1 text-sm text-white/80">
            {isAllFacilitiesSelected
              ? "Đang hiển thị đánh giá và hỏi đáp của tất cả khu sân."
              : `Đang lọc theo khu sân: ${selectedVenue?.name ?? "Đã chọn"}.`}
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadFeedback()}
          disabled={isLoading}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/20 disabled:opacity-60 sm:self-auto"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`} />
          Làm mới
        </button>
      </header>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/15 bg-[#005E2E]/45 p-5 shadow-md backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-100/80">
              Điểm đánh giá TB
            </span>
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400/20 text-amber-300">
              <Star className="h-4 w-4 fill-current" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-extrabold text-white">
            {feedback.summary.totalReviews > 0
              ? `${feedback.summary.averageRating.toFixed(1)} ★`
              : "Chưa có"}
          </p>
          <p className="mt-1 text-xs text-emerald-100/70">
            Trung bình trên thang điểm 5 sao
          </p>
        </div>

        <div className="rounded-2xl border border-white/15 bg-[#005E2E]/45 p-5 shadow-md backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-100/80">
              Tổng lượt đánh giá
            </span>
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-400/20 text-emerald-300">
              <ThumbsUp className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-extrabold text-white">
            {feedback.summary.totalReviews}
          </p>
          <p className="mt-1 text-xs text-emerald-100/70">
            Đánh giá từ khách đã hoàn tất trận đấu
          </p>
        </div>

        <div className="rounded-2xl border border-white/15 bg-[#005E2E]/45 p-5 shadow-md backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-100/80">
              Tổng câu hỏi &amp; bình luận
            </span>
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-sky-400/20 text-sky-300">
              <MessageSquare className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-extrabold text-white">
            {feedback.summary.totalComments}
          </p>
          <p className="mt-1 text-xs text-emerald-100/70">
            Trao đổi hỏi đáp trực tiếp trên trang đặt sân
          </p>
        </div>
      </div>

      {errorMessage ? (
        <div className="rounded-2xl border border-rose-200/40 bg-rose-500/15 px-5 py-3 text-sm text-rose-50">
          {errorMessage}
        </div>
      ) : null}

      {/* Tabs + Content */}
      <div className="rounded-2xl border border-white/15 bg-[#005E2E]/35 p-4 shadow-md sm:p-5">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("reviews")}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                activeTab === "reviews"
                  ? "bg-white text-[#005E2E] shadow"
                  : "bg-white/10 text-white hover:bg-white/20"
              }`}
            >
              <Star className="h-4 w-4" />
              Đánh giá sau trận ({feedback.reviews.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("comments")}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                activeTab === "comments"
                  ? "bg-white text-[#005E2E] shadow"
                  : "bg-white/10 text-white hover:bg-white/20"
              }`}
            >
              <MessageSquare className="h-4 w-4" />
              Bình luận &amp; Hỏi đáp ({feedback.comments.length})
            </button>
          </div>

          {activeTab === "reviews" && (
            <div className="flex flex-wrap items-center gap-1.5">
              {STAR_FILTERS.map((opt) => (
                <button
                  key={String(opt.value)}
                  type="button"
                  onClick={() => setStarFilter(opt.value)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                    starFilter === opt.value
                      ? "border-amber-300 bg-amber-400 text-[#1b2e07] shadow"
                      : "border-white/20 bg-white/5 text-white/85 hover:bg-white/15"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center gap-2 py-12 text-sm text-white/80">
            <Loader2 className="h-5 w-5 animate-spin text-[#84e30f]" />
            Đang tải dữ liệu phản hồi...
          </div>
        ) : activeTab === "reviews" ? (
          filteredReviews.length === 0 ? (
            <div className="rounded-xl border border-white/10 bg-black/15 px-4 py-10 text-center text-sm text-white/75">
              {starFilter === "all"
                ? "Chưa có đánh giá sau trận nào cho khu sân đang chọn."
                : `Không có đánh giá ${starFilter} sao nào.`}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredReviews.map((review) => (
                <article
                  key={review.id}
                  className="rounded-xl border border-white/15 bg-black/20 p-4 transition hover:bg-black/25"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-white">
                          {review.reviewerName}
                        </span>
                        <span className="rounded-full border border-emerald-400/35 bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-200">
                          {review.pitchName}
                        </span>
                        {review.venueName ? (
                          <span className="text-xs text-white/65">
                            • {review.venueName}
                          </span>
                        ) : null}
                        {review.bookingCode ? (
                          <span className="rounded-md bg-white/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-amber-200">
                            {review.bookingCode}
                          </span>
                        ) : null}
                      </div>
                      <p className="text-xs text-white/60">
                        {formatDateVi(review.createdAt)}
                      </p>
                    </div>

                    <div className="flex items-center gap-1 rounded-lg bg-amber-400/15 px-2.5 py-1 text-xs font-bold text-amber-300">
                      {"★".repeat(Math.max(1, Math.min(5, Math.round(review.rating))))}
                      <span className="ml-1 text-white/90">{review.rating}/5</span>
                    </div>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-emerald-50/95">
                    {review.comment || "Khách hàng hài lòng với chất lượng sân."}
                  </p>
                </article>
              ))}
            </div>
          )
        ) : feedback.comments.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-black/15 px-4 py-10 text-center text-sm text-white/75">
            Chưa có câu hỏi hoặc bình luận nào từ khách hàng.
          </div>
        ) : (
          <div className="space-y-3">
            {feedback.comments.map((comment) => {
              const isOwnerReply =
                comment.authorRole === "PITCH_OWNER" ||
                comment.authorRole === "ADMIN";
              const draft = replyDrafts[comment.id] ?? "";
              const isSending = sendingReplyId === comment.id;

              return (
                <article
                  key={comment.id}
                  className="rounded-xl border border-white/15 bg-black/20 p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-white">
                        {comment.authorName}
                      </span>
                      {isOwnerReply ? (
                        <span className="rounded-full border border-lime-400/40 bg-lime-400/20 px-2 py-0.5 text-[10px] font-bold uppercase text-lime-200">
                          Chủ sân
                        </span>
                      ) : null}
                      <span className="rounded-full border border-sky-400/35 bg-sky-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-sky-200">
                        {comment.pitchName}
                      </span>
                      {comment.venueName ? (
                        <span className="text-xs text-white/65">
                          • {comment.venueName}
                        </span>
                      ) : null}
                    </div>
                    <span className="text-xs text-white/60">
                      {formatDateVi(comment.createdAt)}
                    </span>
                  </div>

                  <p className="text-sm leading-relaxed text-emerald-50/95">
                    {comment.content}
                  </p>

                  <form
                    onSubmit={(event) => void handleReplySubmit(event, comment)}
                    className="flex flex-col gap-2 pt-1 sm:flex-row"
                  >
                    <input
                      type="text"
                      value={draft}
                      onChange={(e) =>
                        setReplyDrafts((prev) => ({
                          ...prev,
                          [comment.id]: e.target.value,
                        }))
                      }
                      placeholder={`Trả lời câu hỏi trên ${comment.pitchName}...`}
                      className="h-10 flex-1 rounded-xl border border-white/20 bg-white/95 px-3.5 text-xs text-slate-900 outline-none placeholder:text-slate-400 focus:border-emerald-400"
                    />
                    <button
                      type="submit"
                      disabled={isSending || !draft.trim()}
                      className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 text-xs font-bold text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isSending ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Send className="h-3.5 w-3.5" />
                      )}
                      Trả lời
                    </button>
                  </form>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
