import { api, toQueryString } from "./api";
import type { Completion, Paginated, Quest, RankingEntry } from "../lib/types";

export interface QuestFilters {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  neighborhood?: string;
  difficulty?: string | number;
  all?: boolean;
  deleted?: boolean;
}

export interface MyCompletions {
  items: Completion[];
  totalXp: number;
  count: number;
}

export const questsApi = api.injectEndpoints({
  endpoints: (build) => ({
    listQuests: build.query<Paginated<Quest>, QuestFilters>({
      query: (filters) => `/quests${toQueryString(filters)}`,
      providesTags: (result) => [
        { type: "Quest", id: "LIST" },
        ...(result?.items.map((q) => ({ type: "Quest" as const, id: q.id })) ?? []),
      ],
    }),
    getQuest: build.query<Quest, string>({
      query: (id) => `/quests/${id}`,
      providesTags: (_r, _e, id) => [{ type: "Quest", id }],
    }),
    randomQuest: build.query<Quest, void>({
      query: () => "/quests/random",
      providesTags: [{ type: "Quest", id: "LIST" }],
    }),
    neighborhoods: build.query<string[], void>({
      query: () => "/quests/neighborhoods",
      providesTags: [{ type: "Quest", id: "LIST" }],
    }),
    createQuest: build.mutation<Quest, Record<string, unknown>>({
      query: (body) => ({ url: "/quests", method: "POST", body }),
      invalidatesTags: [{ type: "Quest", id: "LIST" }],
    }),
    updateQuest: build.mutation<Quest, { id: string; body: Record<string, unknown> }>({
      query: ({ id, body }) => ({ url: `/quests/${id}`, method: "PATCH", body }),
      invalidatesTags: (_r, _e, { id }) => [
        { type: "Quest", id },
        { type: "Quest", id: "LIST" },
      ],
    }),
    // hard=false: baja lógica (papelera). hard=true: baja física.
    deleteQuest: build.mutation<void, { id: string; hard?: boolean }>({
      query: ({ id, hard }) => ({ url: `/quests/${id}${hard ? "?hard=true" : ""}`, method: "DELETE" }),
      invalidatesTags: (_r, _e, { id }) => [{ type: "Quest", id }, { type: "Quest", id: "LIST" }, "Completion", "Ranking"],
    }),
    restoreQuest: build.mutation<Quest, string>({
      query: (id) => ({ url: `/quests/${id}/restore`, method: "PATCH" }),
      invalidatesTags: (_r, _e, id) => [{ type: "Quest", id }, { type: "Quest", id: "LIST" }],
    }),

    myCompletions: build.query<MyCompletions, void>({
      query: () => "/completions/me",
      providesTags: ["Completion"],
    }),
    completeQuest: build.mutation<Completion, string>({
      query: (questId) => ({ url: "/completions", method: "POST", body: { questId } }),
      invalidatesTags: ["Completion", "Ranking"],
    }),
    deleteCompletion: build.mutation<void, string>({
      query: (id) => ({ url: `/completions/${id}`, method: "DELETE" }),
      invalidatesTags: ["Completion", "Ranking"],
    }),

    ranking: build.query<RankingEntry[], number | void>({
      query: (limit) => `/ranking?limit=${limit ?? 5}`,
      providesTags: ["Ranking"],
    }),
  }),
});

export const {
  useListQuestsQuery,
  useGetQuestQuery,
  useRandomQuestQuery,
  useNeighborhoodsQuery,
  useCreateQuestMutation,
  useUpdateQuestMutation,
  useDeleteQuestMutation,
  useRestoreQuestMutation,
  useMyCompletionsQuery,
  useCompleteQuestMutation,
  useDeleteCompletionMutation,
  useRankingQuery,
} = questsApi;
