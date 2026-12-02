import apiClient from "@/shared/api/apiClient";
import { logApiError } from "@/shared/utils/apiError";
import type {
  CreateMatchPostCommentPayload,
  CreateMatchPostPayload,
  MatchPost,
  MatchPostComment,
  MatchPostFilters,
  MatchPostStatus,
} from "../types/matchPost.types";

export async function getMatchPosts(filters: MatchPostFilters = {}): Promise<MatchPost[]> {
  try {
    const params: Record<string, string> = {};
    if (filters.teamSize) params.teamSize = filters.teamSize;
    if (filters.skillLevel) params.skillLevel = filters.skillLevel;
    if (filters.costSplit) params.costSplit = filters.costSplit;
    if (filters.status) params.status = filters.status;
    if (filters.q?.trim()) params.q = filters.q.trim();

    const response = await apiClient.get<MatchPost[]>("/match-posts", { params });
    return response.data;
  } catch (error) {
    logApiError("getMatchPosts", error, { filters });
    throw error;
  }
}

export async function createMatchPost(payload: CreateMatchPostPayload): Promise<MatchPost> {
  try {
    const response = await apiClient.post<MatchPost>("/match-posts", payload);
    return response.data;
  } catch (error) {
    logApiError("createMatchPost", error);
    throw error;
  }
}

export async function updateMatchPostStatus(
  postId: number,
  status: MatchPostStatus,
): Promise<MatchPost> {
  try {
    const response = await apiClient.patch<MatchPost>(`/match-posts/${postId}/status`, { status });
    return response.data;
  } catch (error) {
    logApiError("updateMatchPostStatus", error, { postId, status });
    throw error;
  }
}

export async function deleteMatchPost(postId: number): Promise<void> {
  try {
    await apiClient.delete(`/match-posts/${postId}`);
  } catch (error) {
    logApiError("deleteMatchPost", error, { postId });
    throw error;
  }
}

export async function addMatchPostComment(
  postId: number,
  payload: CreateMatchPostCommentPayload,
): Promise<MatchPostComment> {
  try {
    const response = await apiClient.post<MatchPostComment>(
      `/match-posts/${postId}/comments`,
      payload,
    );
    return response.data;
  } catch (error) {
    logApiError("addMatchPostComment", error, { postId });
    throw error;
  }
}
