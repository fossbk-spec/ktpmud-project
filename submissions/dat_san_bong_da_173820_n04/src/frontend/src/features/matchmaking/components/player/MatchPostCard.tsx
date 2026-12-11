import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  Lock,
  MapPin,
  MessageSquare,
  Phone,
  RotateCcw,
  Send,
  Trash2,
  Trophy,
  Users,
  Wallet,
} from "lucide-react";
import type { MatchPost, MatchPostComment, MatchPostStatus } from "../../types/matchPost.types";
import {
  COST_SPLIT_LABELS,
  SKILL_LEVEL_LABELS,
  STATUS_META,
  TEAM_SIZE_LABELS,
  VN_PHONE_REGEX,
  formatMatchDate,
  formatRelativeTime,
  getInitials,
} from "../../utils/matchPostLabels";
import {
  addMatchPostComment,
  deleteMatchPost,
  updateMatchPostStatus,
} from "../../api/matchPostApi";
import { toast } from "@/shared/utils/toast";

interface MatchPostCardProps {
  post: MatchPost;
  currentUserId: number | null;
  isAuthenticated: boolean;
  onPostUpdated: (updated: MatchPost) => void;
  onPostDeleted: (postId: number) => void;
  onCommentAdded: (postId: number, comment: MatchPostComment) => void;
}

export function MatchPostCard({
  post,
  currentUserId,
  isAuthenticated,
  onPostUpdated,
  onPostDeleted,
  onCommentAdded,
}: MatchPostCardProps) {
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  const [statusLoading, setStatusLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const [commentMessage, setCommentMessage] = useState("");
  const [commentPhone, setCommentPhone] = useState("");
  const [commentError, setCommentError] = useState<string | null>(null);
  const [commentSubmitting, setCommentSubmitting] = useState(false);

  const isAuthor = currentUserId !== null && currentUserId === post.authorUserId;
  const statusMeta = STATUS_META[post.status];
  const isPhoneHidden = !post.contactPhone || Boolean(post.phoneHidden);

  const handleCopyPhone = async () => {
    if (!post.contactPhone || post.phoneHidden) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(post.contactPhone);
      }
      setCopied(true);
      toast.success(`Đã sao chép SĐT ${post.contactPhone}`);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.info(`SĐT liên hệ: ${post.contactPhone}`);
    }
  };

  const handleStatusChange = async (nextStatus: MatchPostStatus) => {
    try {
      setStatusLoading(true);
      const updated = await updateMatchPostStatus(post.id, nextStatus);
      onPostUpdated(updated);
      toast.success(`Đã chuyển trạng thái sang "${STATUS_META[nextStatus].label}"`);
    } catch {
      toast.error("Không thể cập nhật trạng thái bài đăng.");
    } finally {
      setStatusLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      setDeleteLoading(true);
      await deleteMatchPost(post.id);
      onPostDeleted(post.id);
      toast.success("Đã xóa bài đăng tìm kèo.");
    } catch {
      toast.error("Không thể xóa bài đăng.");
    } finally {
      setDeleteLoading(false);
      setConfirmDelete(false);
    }
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCommentError(null);

    const msg = commentMessage.trim();
    const phone = commentPhone.trim();
    if (!msg) {
      setCommentError("Vui lòng nhập lời nhắn nhận kèo.");
      return;
    }
    if (phone && !VN_PHONE_REGEX.test(phone)) {
      setCommentError("SĐT không đúng định dạng Việt Nam (10 số, bắt đầu 03/05/07/08/09).");
      return;
    }

    try {
      setCommentSubmitting(true);
      const created = await addMatchPostComment(post.id, {
        message: msg,
        ...(phone ? { contactPhone: phone } : {}),
      });
      onCommentAdded(post.id, created);
      setCommentMessage("");
      setCommentPhone("");
      toast.success("Đã gửi bình luận nhận kèo!");
    } catch {
      setCommentError("Không thể gửi bình luận lúc này.");
    } finally {
      setCommentSubmitting(false);
    }
  };

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition hover:shadow-md">
      {/* Header kiểu Facebook */}
      <div className="flex items-start justify-between gap-3 px-5 pt-5 pb-3">
        <div className="flex items-center gap-3">
          <div
            aria-hidden="true"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#005E2E] to-[#29721D] text-sm font-extrabold text-white shadow-sm"
          >
            {getInitials(post.teamName || post.authorName)}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-bold text-slate-900">
                {post.teamName || post.authorName}
              </h3>
              {post.teamName && post.teamName !== post.authorName && (
                <span className="text-xs text-slate-500">({post.authorName})</span>
              )}
            </div>
            <p className="text-xs text-slate-500" title={new Date(post.createdAt).toLocaleString("vi-VN")}>
              {formatRelativeTime(post.createdAt)}
            </p>
          </div>
        </div>

        <span
          className={`inline-flex shrink-0 items-center rounded-full border px-3 py-1 text-xs font-bold ${statusMeta.badgeClass}`}
        >
          {statusMeta.label}
        </span>
      </div>

      {/* Caption */}
      <div className="px-5 pb-4">
        <p className="whitespace-pre-line text-[15px] leading-relaxed text-slate-800">
          {post.caption}
        </p>
      </div>

      {/* 6 thẻ thông số nổi bật */}
      <div className="mx-5 mb-4 grid grid-cols-1 gap-2.5 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {/* 1. Loại sân */}
        <div className="flex items-start gap-2.5 rounded-lg bg-white p-2.5 shadow-xs">
          <Users size={16} className="mt-0.5 shrink-0 text-[#005E2E]" />
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Loại sân
            </p>
            <p className="text-sm font-bold text-slate-800">
              {TEAM_SIZE_LABELS[post.teamSize]}
            </p>
          </div>
        </div>

        {/* 2. Sân bóng & trạng thái đặt sân */}
        <div className="flex items-start gap-2.5 rounded-lg bg-white p-2.5 shadow-xs">
          <MapPin size={16} className="mt-0.5 shrink-0 text-[#005E2E]" />
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Sân bóng
            </p>
            <p className="truncate text-sm font-bold text-slate-800" title={post.venueName}>
              {post.venueName}
            </p>
            <span
              className={`mt-1 inline-block rounded px-1.5 py-0.5 text-[11px] font-semibold ${
                post.hasBookedPitch
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-amber-50 text-amber-700"
              }`}
            >
              {post.hasBookedPitch ? "Đã có sân" : "Chưa đặt sân"}
            </span>
          </div>
        </div>

        {/* 3. Ngày đá & Khung giờ */}
        <div className="flex items-start gap-2.5 rounded-lg bg-white p-2.5 shadow-xs">
          <Calendar size={16} className="mt-0.5 shrink-0 text-[#005E2E]" />
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Thời gian đá
            </p>
            <p className="text-sm font-bold text-slate-800">
              {formatMatchDate(post.matchDate)}
            </p>
            <p className="text-xs font-medium text-slate-600">{post.timeRange}</p>
          </div>
        </div>

        {/* 4. Trình độ */}
        <div className="flex items-start gap-2.5 rounded-lg bg-white p-2.5 shadow-xs">
          <Trophy size={16} className="mt-0.5 shrink-0 text-[#005E2E]" />
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Trình độ
            </p>
            <p className="text-sm font-bold text-slate-800">
              {SKILL_LEVEL_LABELS[post.skillLevel]}
            </p>
          </div>
        </div>

        {/* 5. Chia tiền sân */}
        <div className="flex items-start gap-2.5 rounded-lg bg-white p-2.5 shadow-xs">
          <Wallet size={16} className="mt-0.5 shrink-0 text-[#005E2E]" />
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Chia tiền sân
            </p>
            <p className="text-sm font-bold text-slate-800">
              {COST_SPLIT_LABELS[post.costSplit]}
            </p>
          </div>
        </div>

        {/* 6. SĐT liên hệ */}
        <div className="flex items-start gap-2.5 rounded-lg bg-white p-2.5 shadow-xs">
          <Phone size={16} className="mt-0.5 shrink-0 text-[#005E2E]" />
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Liên hệ đại diện
            </p>
            <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
              {isPhoneHidden ? (
                <span className="text-xs font-semibold text-slate-500">
                  Đăng nhập để xem SĐT
                </span>
              ) : (
                <>
                  <a
                    href={`tel:${post.contactPhone}`}
                    className="text-sm font-bold text-[#005E2E] hover:underline"
                  >
                    {post.contactPhone}
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyPhone}
                    aria-label={`Sao chép số điện thoại ${post.contactPhone}`}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-100"
                  >
                    {copied ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} />}
                    {copied ? "Đã chép" : "Copy"}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-y border-slate-100 bg-slate-50/50 px-5 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          {isPhoneHidden ? (
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#005E2E] px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-[#004a24]"
            >
              <Lock size={14} />
              Đăng nhập để xem SĐT
            </button>
          ) : (
            <a
              href={`tel:${post.contactPhone}`}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#005E2E] px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-[#004a24]"
            >
              <Phone size={14} />
              Gọi ngay
            </a>
          )}

          {!post.hasBookedPitch && (
            <button
              type="button"
              onClick={() => navigate("/booking")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-1.5 text-xs font-bold text-amber-800 transition hover:bg-amber-100"
            >
              <Calendar size={14} />
              Đặt sân ngay
            </button>
          )}
        </div>

        {/* Author Controls */}
        {isAuthor && (
          <div className="flex flex-wrap items-center gap-1.5">
            {post.status === "OPEN" ? (
              <>
                <button
                  type="button"
                  disabled={statusLoading}
                  onClick={() => handleStatusChange("MATCHED")}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                >
                  <CheckCircle2 size={13} />
                  Chốt kèo
                </button>
                <button
                  type="button"
                  disabled={statusLoading}
                  onClick={() => handleStatusChange("CLOSED")}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
                >
                  <Lock size={13} />
                  Đóng bài
                </button>
              </>
            ) : (
              <button
                type="button"
                disabled={statusLoading}
                onClick={() => handleStatusChange("OPEN")}
                className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-50"
              >
                <RotateCcw size={13} />
                Mở lại
              </button>
            )}

            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
              >
                <Trash2 size={13} />
                Xóa bài
              </button>
            ) : (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={deleteLoading}
                  onClick={handleDelete}
                  className="rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-50"
                >
                  Xác nhận xóa
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Hủy
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Comments Section */}
      <div className="bg-slate-50/40 px-5 py-4">
        <div className="mb-3 flex items-center gap-1.5 text-xs font-bold text-slate-600">
          <MessageSquare size={14} className="text-[#005E2E]" />
          Bình luận nhận kèo ({post.comments.length})
        </div>

        {post.comments.length > 0 && (
          <ul className="mb-3 space-y-2.5">
            {post.comments.map((c) => (
              <li
                key={c.id}
                className="rounded-xl border border-slate-200/80 bg-white px-3.5 py-2.5 text-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">{c.authorName}</span>
                    {c.contactPhone && (
                      <a
                        href={`tel:${c.contactPhone}`}
                        className="rounded bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700 hover:underline"
                      >
                        {c.contactPhone}
                      </a>
                    )}
                  </div>
                  <span className="text-[11px] text-slate-400">
                    {formatRelativeTime(c.createdAt)}
                  </span>
                </div>
                <p className="mt-1 text-slate-700">{c.message}</p>
              </li>
            ))}
          </ul>
        )}

        {isAuthenticated ? (
          <form onSubmit={handleCommentSubmit} className="space-y-2">
            {commentError && (
              <p className="text-xs font-medium text-rose-600">{commentError}</p>
            )}
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={commentMessage}
                onChange={(e) => setCommentMessage(e.target.value)}
                placeholder="Nhắn nhận kèo (VD: Bên mình đủ 7 người, giữ kèo nhé)..."
                aria-label="Nội dung bình luận nhận kèo"
                className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-[#005E2E]"
              />
              <input
                type="tel"
                value={commentPhone}
                onChange={(e) => setCommentPhone(e.target.value)}
                placeholder="SĐT (tùy chọn)"
                aria-label="Số điện thoại bình luận"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-[#005E2E] sm:w-40"
              />
              <button
                type="submit"
                disabled={commentSubmitting}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#005E2E] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#004a24] disabled:opacity-50"
              >
                <Send size={14} />
                Gửi
              </button>
            </div>
          </form>
        ) : (
          <div className="flex items-center justify-between rounded-xl border border-dashed border-slate-300 bg-white px-3.5 py-2.5 text-xs text-slate-600">
            <span>Đăng nhập để bình luận nhận kèo với đội bóng này.</span>
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="font-bold text-[#005E2E] hover:underline"
            >
              Đăng nhập
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
