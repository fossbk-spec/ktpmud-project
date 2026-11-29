export { MatchCard } from "./components/player/MatchCard";
export { CreateMatchModal } from "./components/player/CreateMatchModal";
export { MatchPostCard } from "./components/player/MatchPostCard";
export { CreateMatchPostModal } from "./components/player/CreateMatchPostModal";
export { useMatchStore } from "./model/matchStore";
export type { MatchResponse, MatchSkillLevel, MatchStatus, MatchRequestResponse } from "./types/matchmaking.types";
export type {
  MatchPost,
  MatchPostComment,
  MatchPostCostSplit,
  MatchPostFilters,
  MatchPostSkillLevel,
  MatchPostStatus,
  MatchPostTeamSize,
  CreateMatchPostPayload,
  CreateMatchPostCommentPayload,
} from "./types/matchPost.types";
export * from "./api/matchmakingApi";
export * from "./api/matchPostApi";
export * from "./utils/matchPostLabels";

// Legacy exports to prevent Admin matchmaking pages from breaking
export { MatchmakingList } from "./components/admin/MatchmakingList";
export { useMatchmakingManagement } from "./hooks/useMatchmakingManagement";
export { usePlayerMatchList } from "./hooks/usePlayerMatchList";
export type { PlayerMatchItem } from "./types/matchmaking.types";
