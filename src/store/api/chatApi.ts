import { baseApi } from "./baseApi";
import type { SessionListResponse, AllMessagesResponse } from "@/types";

export const chatApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getSessions: builder.query<SessionListResponse, number>({
      query: (limit) => `/api/chat/sessions?limit=${limit}`,
      providesTags: ["Sessions"],
    }),
    getSessionMessages: builder.query<AllMessagesResponse, string>({
      query: (sessionId) => `/api/chat/sessions/${sessionId}/messages`,
      providesTags: (_result, _error, sessionId) => [
        { type: "Messages", id: sessionId },
      ],
    }),
    createSession: builder.mutation<{ session_id: string }, void>({
      query: () => ({
        url: "/api/chat/sessions",
        method: "POST",
      }),
      invalidatesTags: ["Sessions"],
    }),
    deleteSession: builder.mutation<void, string>({
      query: (sessionId) => ({
        url: `/api/chat/sessions/${sessionId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Sessions"],
    }),
  }),
});

export const {
  useGetSessionsQuery,
  useGetSessionMessagesQuery,
  useCreateSessionMutation,
  useDeleteSessionMutation,
} = chatApi;
