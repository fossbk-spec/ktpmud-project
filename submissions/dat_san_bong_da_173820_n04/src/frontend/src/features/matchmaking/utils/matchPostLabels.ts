import type {
  MatchPostCostSplit,
  MatchPostSkillLevel,
  MatchPostStatus,
  MatchPostTeamSize,
} from "../types/matchPost.types";

export const VN_PHONE_REGEX = /^0[35789]\d{8}$/;

export const STANDARD_MATCH_TIME_SLOTS = [
  "06:00 - 07:30",
  "07:30 - 09:00",
  "16:00 - 17:30",
  "17:30 - 19:00",
  "19:00 - 20:30",
  "20:30 - 22:00",
] as const;

export const TEAM_SIZE_LABELS: Record<MatchPostTeamSize, string> = {
  "5v5": "Đội 5 người (5v5)",
  "7v7": "Đội 7 người (7v7)",
  "11v11": "Đội 11 người (11v11)",
};

export const SKILL_LEVEL_LABELS: Record<MatchPostSkillLevel, string> = {
  FUN: "Vui vẻ",
  AVERAGE: "Trung bình",
  GOOD: "Khá",
  HARD: "Cứng",
};

export const COST_SPLIT_LABELS: Record<MatchPostCostSplit, string> = {
  "50_50": "Chia đôi 50/50",
  "60_40": "60/40",
  "70_30": "70/30",
  LOSER_PAYS: "Thua trả 100%",
  NEGOTIABLE: "Thỏa thuận",
};

export const STATUS_META: Record<
  MatchPostStatus,
  { label: string; badgeClass: string }
> = {
  OPEN: {
    label: "Đang tìm đối",
    badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200",
  },
  MATCHED: {
    label: "Đã chốt kèo",
    badgeClass: "bg-amber-100 text-amber-800 border-amber-200",
  },
  CLOSED: {
    label: "Đã đóng",
    badgeClass: "bg-slate-200 text-slate-700 border-slate-300",
  },
};

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "ĐB";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function formatRelativeTime(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "Vừa xong";
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return "Vừa xong";
  if (diffMins < 60) return `${diffMins} phút trước`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours} giờ trước`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays} ngày trước`;
  return date.toLocaleDateString("vi-VN");
}

export function formatMatchDate(dateStr: string): string {
  if (!dateStr) return "";
  const [y, m, d] = dateStr.split("-");
  if (!y || !m || !d) return dateStr;
  return `${d}/${m}/${y}`;
}
