'use client';

import { useEffect, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import { hydrateChat } from '@/lib/features/chat/chatSlice';
import { ChatState } from '@/types';

const STORAGE_KEY = 'geonli_chat_storage';

export default function SessionInitializer() {
    const dispatch = useAppDispatch();
    const chatState = useAppSelector((state) => state.chat);
    const isHydrated = useRef(false);

    // Load from local storage on mount
    useEffect(() => {
        if (typeof window !== 'undefined') {
            const stored = localStorage.getItem(STORAGE_KEY);
            if (stored) {
                try {
                    const parsed: ChatState = JSON.parse(stored);
                    dispatch(hydrateChat(parsed));
                } catch (e) {
                    console.error("Failed to load chat state from local storage", e);
                }
            }
            isHydrated.current = true;
        }
    }, [dispatch]);

    // Save to local storage on change
    useEffect(() => {
        if (isHydrated.current && typeof window !== 'undefined') {
            // Debounce could be added here if needed, but for now direct save
            localStorage.setItem(STORAGE_KEY, JSON.stringify(chatState));
        }
    }, [chatState]);

    return null;
}
