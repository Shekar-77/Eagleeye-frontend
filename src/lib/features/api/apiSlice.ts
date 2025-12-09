import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export interface EvalResponse {
    request_id?: string;
    status?: string;
    duration_seconds?: number;
    outputs: Record<string, any>;
}

export interface CaptionResponse {
    caption: string;
}

export const apiSlice = createApi({
    reducerPath: 'api',
    baseQuery: fetchBaseQuery({
        baseUrl: process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000',
    }),
    endpoints: (builder) => ({
        sendMessage: builder.mutation<EvalResponse, FormData>({
            query: (body) => ({
                url: '/geoNLI/backend',
                method: 'POST',
                body,
            }),
        }),
        generateCaption: builder.mutation<CaptionResponse, FormData>({
            query: (body) => ({
                url: '/geoNLI/backend',
                method: 'POST',
                body,
            }),
        }),
    }),
});

export const { useSendMessageMutation, useGenerateCaptionMutation } = apiSlice;
