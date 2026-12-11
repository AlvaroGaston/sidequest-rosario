import { api, toQueryString } from "./api";
import type { MyRewards, Paginated, Reward } from "../lib/types";

export interface RewardFilters {
  page?: number;
  limit?: number;
  search?: string;
  rarity?: string;
  deleted?: boolean;
}

export const rewardsApi = api.injectEndpoints({
  endpoints: (build) => ({
    listRewards: build.query<Paginated<Reward>, RewardFilters>({
      query: (filters) => `/rewards${toQueryString(filters)}`,
      providesTags: (result) => [
        { type: "Reward", id: "LIST" },
        ...(result?.items.map((r) => ({ type: "Reward" as const, id: r.id })) ?? []),
      ],
    }),
    // Depende también de las misiones completadas: al completar una, se recalcula el progreso.
    myRewards: build.query<MyRewards, void>({
      query: () => "/rewards/me",
      providesTags: [{ type: "Reward", id: "LIST" }, "Completion"],
    }),
    getReward: build.query<Reward, string>({
      query: (id) => `/rewards/${id}`,
      providesTags: (_r, _e, id) => [{ type: "Reward", id }],
    }),
    createReward: build.mutation<Reward, Record<string, unknown>>({
      query: (body) => ({ url: "/rewards", method: "POST", body }),
      invalidatesTags: [{ type: "Reward", id: "LIST" }],
    }),
    updateReward: build.mutation<Reward, { id: string; body: Record<string, unknown> }>({
      query: ({ id, body }) => ({ url: `/rewards/${id}`, method: "PATCH", body }),
      invalidatesTags: (_r, _e, { id }) => [
        { type: "Reward", id },
        { type: "Reward", id: "LIST" },
      ],
    }),
    deleteReward: build.mutation<void, { id: string; hard?: boolean }>({
      query: ({ id, hard }) => ({ url: `/rewards/${id}${hard ? "?hard=true" : ""}`, method: "DELETE" }),
      invalidatesTags: (_r, _e, { id }) => [
        { type: "Reward", id },
        { type: "Reward", id: "LIST" },
      ],
    }),
    restoreReward: build.mutation<Reward, string>({
      query: (id) => ({ url: `/rewards/${id}/restore`, method: "PATCH" }),
      invalidatesTags: (_r, _e, id) => [
        { type: "Reward", id },
        { type: "Reward", id: "LIST" },
      ],
    }),
  }),
});

export const {
  useListRewardsQuery,
  useMyRewardsQuery,
  useGetRewardQuery,
  useCreateRewardMutation,
  useUpdateRewardMutation,
  useDeleteRewardMutation,
  useRestoreRewardMutation,
} = rewardsApi;
