import { useState } from "react";
import { X, MapPin, Calendar, Clock, Users, Trophy, Wallet, Phone } from "lucide-react";
import { z } from "zod";
import type { VenueResponseDTO } from "@/features/venue/types/venue.types";
import type {
  CreateMatchPostPayload,
  MatchPost,
  MatchPostCostSplit,
  MatchPostSkillLevel,
  MatchPostTeamSize,
} from "../../types/matchPost.types";
import {
  COST_SPLIT_LABELS,
  SKILL_LEVEL_LABELS,
  STANDARD_MATCH_TIME_SLOTS,
  TEAM_SIZE_LABELS,
  VN_PHONE_REGEX,
} from "../../utils/matchPostLabels";
import { createMatchPost } from "../../api/matchPostApi";
import { toast } from "@/shared/utils/toast";

const createMatchPostSchema = z.object({
  teamName: z.string().trim().max(80, "Tên đội tối đa 80 ký tự").optional(),
  teamSize: z.enum(["5v5", "7v7", "11v11"]),
  venueName: z.string().trim().min(2, "Vui lòng chọn sân bóng hoặc nhập khu vực thi đấu"),
  hasBookedPitch: z.boolean(),
  matchDate: z.string().min(1, "Vui lòng chọn ngày thi đấu"),
  timeRange: z.string().trim().min(3, "Vui lòng chọn hoặc nhập khung giờ thi đấu"),
  skillLevel: z.enum(["FUN", "AVERAGE", "GOOD", "HARD"]),
  costSplit: z.enum(["50_50", "60_40", "70_30", "LOSER_PAYS", "NEGOTIABLE"]),
  contactPhone: z
    .string()
    .trim()
    .regex(VN_PHONE_REGEX, "SĐT liên hệ không hợp lệ (10 số, bắt đầu bằng 03/05/07/08/09)"),
  caption: z.string().trim().min(5, "Vui lòng nhập nội dung bài đăng (tối thiểu 5 ký tự)"),
});

interface CreateMatchPostModalProps {
  isOpen: boolean;
  venues: VenueResponseDTO[];
  defaultAuthorName?: string;
  onClose: () => void;
  onCreated: (post: MatchPost) => void;
}

export function CreateMatchPostModal({
  isOpen,
  venues,
  defaultAuthorName = "",
  onClose,
  onCreated,
}: CreateMatchPostModalProps) {
  const today = new Date().toISOString().slice(0, 10);

  const [teamName, setTeamName] = useState(defaultAuthorName);
  const [teamSize, setTeamSize] = useState<MatchPostTeamSize>("7v7");
  const [venueMode, setVenueMode] = useState<"select" | "custom">(
    venues.length > 0 ? "select" : "custom",
  );
  const [selectedVenueId, setSelectedVenueId] = useState<string>(
    venues.length > 0 ? String(venues[0].id) : "",
  );
  const [customVenueName, setCustomVenueName] = useState("");
  const [hasBookedPitch, setHasBookedPitch] = useState(true);
  const [matchDate, setMatchDate] = useState(today);
  const [timeSlotOption, setTimeSlotOption] = useState<string>(STANDARD_MATCH_TIME_SLOTS[3]);
  const [customTimeRange, setCustomTimeRange] = useState("");
  const [skillLevel, setSkillLevel] = useState<MatchPostSkillLevel>("AVERAGE");
  const [costSplit, setCostSplit] = useState<MatchPostCostSplit>("50_50");
  const [contactPhone, setContactPhone] = useState("");
  const [caption, setCaption] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const chosenVenue =
      venueMode === "select"
        ? venues.find((v) => String(v.id) === selectedVenueId) ?? null
        : null;
    const resolvedVenueName =
      venueMode === "select" ? (chosenVenue?.name ?? "") : customVenueName.trim();
    const resolvedTimeRange =
      timeSlotOption === "CUSTOM" ? customTimeRange.trim() : timeSlotOption;

    const parsed = createMatchPostSchema.safeParse({
      teamName: teamName.trim() || undefined,
      teamSize,
      venueName: resolvedVenueName,
      hasBookedPitch,
      matchDate,
      timeRange: resolvedTimeRange,
      skillLevel,
      costSplit,
      contactPhone,
      caption,
    });

    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? "Thông tin bài đăng chưa hợp lệ.");
      return;
    }

    const payload: CreateMatchPostPayload = {
      teamName: parsed.data.teamName,
      teamSize: parsed.data.teamSize,
      venueId: chosenVenue ? chosenVenue.id : null,
      venueName: parsed.data.venueName,
      hasBookedPitch: parsed.data.hasBookedPitch,
      matchDate: parsed.data.matchDate,
      timeRange: parsed.data.timeRange,
      skillLevel: parsed.data.skillLevel,
      costSplit: parsed.data.costSplit,
      contactPhone: parsed.data.contactPhone,
      caption: parsed.data.caption,
    };

    try {
      setSubmitting(true);
      const created = await createMatchPost(payload);
      toast.success("Đăng bài tìm kèo thành công!");
      onCreated(created);
      onClose();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Không thể đăng bài lúc này. Vui lòng thử lại.";
      setErrorMsg(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-match-post-title"
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
          <div>
            <h2 id="create-match-post-title" className="text-lg font-bold text-slate-900">
              Đăng bài tìm kèo giao hữu
            </h2>
            <p className="text-xs text-slate-500">
              Điền đủ thông tin để các đội bóng khác dễ dàng chốt kèo với bạn
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại"
            className="rounded-full p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
            >
              {errorMsg}
            </div>
          )}

          {/* Tên đội / Người đại diện */}
          <div>
            <label htmlFor="mp-team-name" className="mb-1.5 block text-sm font-semibold text-slate-700">
              Tên đội bóng / Người đại diện
            </label>
            <input
              id="mp-team-name"
              type="text"
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              placeholder="Ví dụ: Đội Giao Lưu Bách Khoa"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-[#005E2E] focus:ring-2 focus:ring-[#005E2E]/20"
            />
          </div>

          {/* Caption Facebook */}
          <div>
            <label htmlFor="mp-caption" className="mb-1.5 block text-sm font-semibold text-slate-700">
              Nội dung bài đăng <span className="text-rose-500">*</span>
            </label>
            <textarea
              id="mp-caption"
              rows={3}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="VD: Tối nay 19h đội mình đá sân Thành Phát, cần tìm 1 đối vui vẻ đá sạch, không chơi xấu..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-[#005E2E] focus:ring-2 focus:ring-[#005E2E]/20"
            />
          </div>

          {/* Grid 6 thông số */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* 1. Loại sân / Đội mấy người */}
            <div>
              <label htmlFor="mp-team-size" className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-700">
                <Users size={15} className="text-[#005E2E]" />
                Đội mấy người / Loại sân <span className="text-rose-500">*</span>
              </label>
              <select
                id="mp-team-size"
                value={teamSize}
                onChange={(e) => setTeamSize(e.target.value as MatchPostTeamSize)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-[#005E2E]"
              >
                {(Object.keys(TEAM_SIZE_LABELS) as MatchPostTeamSize[]).map((key) => (
                  <option key={key} value={key}>
                    {TEAM_SIZE_LABELS[key]}
                  </option>
                ))}
              </select>
            </div>

            {/* 4. Trình độ */}
            <div>
              <label htmlFor="mp-skill" className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-700">
                <Trophy size={15} className="text-[#005E2E]" />
                Trình độ <span className="text-rose-500">*</span>
              </label>
              <select
                id="mp-skill"
                value={skillLevel}
                onChange={(e) => setSkillLevel(e.target.value as MatchPostSkillLevel)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-[#005E2E]"
              >
                {(Object.keys(SKILL_LEVEL_LABELS) as MatchPostSkillLevel[]).map((key) => (
                  <option key={key} value={key}>
                    {SKILL_LEVEL_LABELS[key]}
                  </option>
                ))}
              </select>
            </div>

            {/* 3a. Ngày đá */}
            <div>
              <label htmlFor="mp-date" className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-700">
                <Calendar size={15} className="text-[#005E2E]" />
                Ngày đá <span className="text-rose-500">*</span>
              </label>
              <input
                id="mp-date"
                type="date"
                value={matchDate}
                min={today}
                onChange={(e) => setMatchDate(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-[#005E2E]"
              />
            </div>

            {/* 3b. Khung giờ */}
            <div>
              <label htmlFor="mp-time" className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-700">
                <Clock size={15} className="text-[#005E2E]" />
                Khung giờ <span className="text-rose-500">*</span>
              </label>
              <select
                id="mp-time"
                value={timeSlotOption}
                onChange={(e) => setTimeSlotOption(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-[#005E2E]"
              >
                {STANDARD_MATCH_TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
                <option value="CUSTOM">Nhập khung giờ tự do...</option>
              </select>
              {timeSlotOption === "CUSTOM" && (
                <input
                  type="text"
                  value={customTimeRange}
                  onChange={(e) => setCustomTimeRange(e.target.value)}
                  placeholder="VD: 18:15 - 19:45"
                  aria-label="Khung giờ tự do"
                  className="mt-2 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-[#005E2E]"
                />
              )}
            </div>

            {/* 5. Chia tiền sân */}
            <div>
              <label htmlFor="mp-cost" className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-700">
                <Wallet size={15} className="text-[#005E2E]" />
                Chia tiền sau đá xong <span className="text-rose-500">*</span>
              </label>
              <select
                id="mp-cost"
                value={costSplit}
                onChange={(e) => setCostSplit(e.target.value as MatchPostCostSplit)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-[#005E2E]"
              >
                {(Object.keys(COST_SPLIT_LABELS) as MatchPostCostSplit[]).map((key) => (
                  <option key={key} value={key}>
                    {COST_SPLIT_LABELS[key]}
                  </option>
                ))}
              </select>
            </div>

            {/* 6. SĐT liên hệ */}
            <div>
              <label htmlFor="mp-phone" className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-700">
                <Phone size={15} className="text-[#005E2E]" />
                SĐT liên hệ <span className="text-rose-500">*</span>
              </label>
              <input
                id="mp-phone"
                type="tel"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="VD: 0900000101"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-[#005E2E]"
              />
            </div>
          </div>

          {/* 2. Sân bóng & Trạng thái đặt sân */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-sm font-semibold text-slate-800">
                <MapPin size={15} className="text-[#005E2E]" />
                Sân bóng / Khu vực thi đấu <span className="text-rose-500">*</span>
              </span>
              {venues.length > 0 && (
                <div className="flex rounded-lg border border-slate-300 bg-white p-0.5 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setVenueMode("select")}
                    className={`rounded-md px-2.5 py-1 transition ${
                      venueMode === "select" ? "bg-[#005E2E] text-white" : "text-slate-600"
                    }`}
                  >
                    Chọn cụm sân
                  </button>
                  <button
                    type="button"
                    onClick={() => setVenueMode("custom")}
                    className={`rounded-md px-2.5 py-1 transition ${
                      venueMode === "custom" ? "bg-[#005E2E] text-white" : "text-slate-600"
                    }`}
                  >
                    Nhập tự do
                  </button>
                </div>
              )}
            </div>

            {venueMode === "select" && venues.length > 0 ? (
              <select
                aria-label="Chọn cụm sân bóng"
                value={selectedVenueId}
                onChange={(e) => setSelectedVenueId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-[#005E2E]"
              >
                {venues.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name} — {v.address}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                aria-label="Tên sân hoặc khu vực tự do"
                value={customVenueName}
                onChange={(e) => setCustomVenueName(e.target.value)}
                placeholder="VD: Khu vực Cầu Giấy / Sân bóng Đông Đô"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-[#005E2E]"
              />
            )}

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-700">
                <input
                  type="radio"
                  name="hasBookedPitch"
                  checked={hasBookedPitch}
                  onChange={() => setHasBookedPitch(true)}
                  className="accent-[#005E2E]"
                />
                Đã có sân
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-700">
                <input
                  type="radio"
                  name="hasBookedPitch"
                  checked={!hasBookedPitch}
                  onChange={() => setHasBookedPitch(false)}
                  className="accent-[#005E2E]"
                />
                Chưa đặt sân
              </label>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-[#005E2E] px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#004a24] disabled:opacity-60"
            >
              {submitting ? "Đang đăng bài..." : "Đăng bài tìm kèo"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
