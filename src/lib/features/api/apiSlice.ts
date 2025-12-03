import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export interface EvalResponse {
    request_id: string;
    status: string;
    duration_seconds: number;
    outputs: Record<string, any>;
}

export const apiSlice = createApi({
    reducerPath: 'api',
    baseQuery: fetchBaseQuery({ baseUrl: 'http://172.29.25.117:8000' }),
    endpoints: (builder) => ({
        sendMessage: builder.mutation<EvalResponse, FormData>({
            query: (body) => ({
                url: '/geoNLI/agent',
                method: 'POST',
                body,
            }),
        }),
        getChatHistory: builder.query<any, string>({
            query: (sessionId) => `/geoNLI/chats/${sessionId}`,
        }),
        deleteSession: builder.mutation<void, string>({
            query: (sessionId) => ({
                url: `/geoNLI/sessions/${sessionId}`,
                method: 'DELETE',
            }),
        }),
        clearChat: builder.mutation<void, string>({
            query: (sessionId) => ({
                url: `/geoNLI/chats/${sessionId}/clear`,
                method: 'POST',
            }),
        }),
        getSessions: builder.query<any, void>({
            query: () => '/geoNLI/sessions',
        }),
    }),
});

export const { useSendMessageMutation, useGetChatHistoryQuery, useDeleteSessionMutation, useClearChatMutation, useGetSessionsQuery } = apiSlice;
