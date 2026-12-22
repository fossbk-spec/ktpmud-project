export type MatchPostTeamSize = "5v5" | "7v7" | "11v11";
export type MatchPostSkillLevel = "FUN" | "AVERAGE" | "GOOD" | "HARD";
export type MatchPostCostSplit = "50_50" | "60_40" | "70_30" | "LOSER_PAYS" | "NEGOTIABLE";
export type MatchPostStatus = "OPEN" | "MATCHED" | "CLOSED";

export interface MatchPostComment {
  id: number;
  authorUserId: number;
  authorName: string;
  contactPhone?: string;
  message: string;
  createdAt: string;
}

export interface MatchPost {
  id: number;
  authorUserId: number;
  authorName: string;
  teamName: string;
  teamSize: MatchPostTeamSize;
  venueId: number | null;
  venueName: string;
  hasBookedPitch: boolean;
  matchDate: string;
  timeRange: string;
  skillLevel: MatchPostSkillLevel;
  costSplit: MatchPostCostSplit;
  contactPhone: string | null;
  phoneHidden?: boolean;
  caption: string;
  status: MatchPostStatus;
  comments: MatchPostComment[];
  createdAt: string;
  updatedAt: string;
}

export interface MatchPostFilters {
  teamSize?: MatchPostTeamSize | "";
  skillLevel?: MatchPostSkillLevel | "";
  costSplit?: MatchPostCostSplit | "";
  status?: MatchPostStatus | "";
  q?: string;
}

export interface CreateMatchPostPayload {
  teamName?: string;
  teamSize: MatchPostTeamSize;
  venueId: number | null;
  venueName: string;
  hasBookedPitch: boolean;
  matchDate: string;
  timeRange: string;
  skillLevel: MatchPostSkillLevel;
  costSplit: MatchPostCostSplit;
  contactPhone: string | null;
  phoneHidden?: boolean;
  caption: string;
}

export interface CreateMatchPostCommentPayload {
  message: string;
  contactPhone?: string;
}
