'use client';

import { useEffect } from 'react';
import { useAppDispatch } from '@/lib/hooks';
import { setSessions } from '@/lib/features/chat/chatSlice';
import { useGetSessionsQuery } from '@/lib/features/api/apiSlice';
import { Session } from '@/types';

export default function SessionInitializer() {
    const dispatch = useAppDispatch();
    const { data: sessionsData, isSuccess } = useGetSessionsQuery();

    useEffect(() => {
        if (isSuccess && sessionsData) {
            // Adapt API response to Session type if needed
            // Assuming API returns an array of sessions matching the Session interface
            // or close enough to map.
            // Example mapping if API returns { sessions: [...] } or just [...]
            const sessions: Session[] = Array.isArray(sessionsData) ? sessionsData : (sessionsData.sessions || []);

            // Map fields if necessary, e.g., if API uses snake_case
            const formattedSessions: Session[] = sessions.map((s: any) => ({
                id: s.id || s.session_id,
                title: s.title || 'New Chat',
                createdAt: s.created_at ? new Date(s.created_at).getTime() : Date.now(),
                lastMessageAt: s.last_message_at ? new Date(s.last_message_at).getTime() : Date.now(),
                preview: s.preview || 'Start a new conversation...',
            }));

            dispatch(setSessions(formattedSessions));
        }
    }, [sessionsData, isSuccess, dispatch]);

    return null; // This component renders nothing
}
