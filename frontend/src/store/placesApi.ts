import { api, toQueryString } from "./api";
import type { Paginated, Place } from "../lib/types";

export interface PlaceFilters {
  page?: number;
  limit?: number;
  search?: string;
  type?: string;
  neighborhood?: string;
  openLate?: boolean;
  minRating?: string | number;
  deleted?: boolean;
}

export const placesApi = api.injectEndpoints({
  endpoints: (build) => ({
    listPlaces: build.query<Paginated<Place>, PlaceFilters>({
      query: (filters) => `/places${toQueryString(filters)}`,
      providesTags: (result) => [
        { type: "Place", id: "LIST" },
        ...(result?.items.map((p) => ({ type: "Place" as const, id: p.id })) ?? []),
      ],
    }),
    getPlace: build.query<Place, string>({
      query: (id) => `/places/${id}`,
      providesTags: (_r, _e, id) => [{ type: "Place", id }],
    }),
    createPlace: build.mutation<Place, Record<string, unknown>>({
      query: (body) => ({ url: "/places", method: "POST", body }),
      invalidatesTags: [{ type: "Place", id: "LIST" }],
    }),
    updatePlace: build.mutation<Place, { id: string; body: Record<string, unknown> }>({
      query: ({ id, body }) => ({ url: `/places/${id}`, method: "PATCH", body }),
      invalidatesTags: (_r, _e, { id }) => [
        { type: "Place", id },
        { type: "Place", id: "LIST" },
      ],
    }),
    deletePlace: build.mutation<void, { id: string; hard?: boolean }>({
      query: ({ id, hard }) => ({ url: `/places/${id}${hard ? "?hard=true" : ""}`, method: "DELETE" }),
      invalidatesTags: (_r, _e, { id }) => [
        { type: "Place", id },
        { type: "Place", id: "LIST" },
      ],
    }),
    restorePlace: build.mutation<Place, string>({
      query: (id) => ({ url: `/places/${id}/restore`, method: "PATCH" }),
      invalidatesTags: (_r, _e, id) => [
        { type: "Place", id },
        { type: "Place", id: "LIST" },
      ],
    }),
  }),
});

export const {
  useListPlacesQuery,
  useGetPlaceQuery,
  useCreatePlaceMutation,
  useUpdatePlaceMutation,
  useDeletePlaceMutation,
  useRestorePlaceMutation,
} = placesApi;
