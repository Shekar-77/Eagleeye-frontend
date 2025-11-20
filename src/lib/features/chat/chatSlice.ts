import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ChatState, Message, Session, ImageMetadata, SessionImageData } from '@/types';
import { v4 as uuidv4 } from 'uuid';

const initialState: ChatState = {
    sessions: [],
    currentSessionId: null,
    messages: {},
    sessionImages: {},
    isUploading: false,
};

const chatSlice = createSlice({
    name: 'chat',
    initialState,
    reducers: {
        createSession: (state) => {
            const newSession: Session = {
                id: uuidv4(),
                title: 'New Chat',
                createdAt: Date.now(),
                lastMessageAt: Date.now(),
                preview: 'Start a new conversation...',
            };
            state.sessions.unshift(newSession);
            state.currentSessionId = newSession.id;
            state.messages[newSession.id] = [];
            state.sessionImages[newSession.id] = null;
        },
        switchSession: (state, action: PayloadAction<string>) => {
            state.currentSessionId = action.payload;
        },
        addMessage: (state, action: PayloadAction<{ sessionId: string; message: Message }>) => {
            const { sessionId, message } = action.payload;
            if (!state.messages[sessionId]) {
                state.messages[sessionId] = [];
            }
            state.messages[sessionId].push(message);

            // Update session preview and time
            const session = state.sessions.find(s => s.id === sessionId);
            if (session) {
                session.lastMessageAt = message.timestamp;
                session.preview = message.content.substring(0, 50) + (message.content.length > 50 ? '...' : '');

                // Update title to first user message if still "New Chat"
                if (session.title === 'New Chat' && message.role === 'user') {
                    session.title = message.content.substring(0, 30) + (message.content.length > 30 ? '...' : '');
                }
            }
        },
        setUploading: (state, action: PayloadAction<boolean>) => {
            state.isUploading = action.payload;
        },
        setUploadedImage: (state, action: PayloadAction<{ url: string; metadata: ImageMetadata }>) => {
            if (state.currentSessionId) {
                state.sessionImages[state.currentSessionId] = {
                    url: action.payload.url,
                    metadata: action.payload.metadata
                };
            }
        },
        clearImage: (state) => {
            if (state.currentSessionId) {
                state.sessionImages[state.currentSessionId] = null;
            }
        },
        clearChat: (state) => {
            if (state.currentSessionId) {
                state.messages[state.currentSessionId] = [];
                state.sessionImages[state.currentSessionId] = null;
                const session = state.sessions.find(s => s.id === state.currentSessionId);
                if (session) {
                    session.preview = 'Start a new conversation...';
                    session.title = 'New Chat';
                }
            }
        }
    },
});

export const { createSession, switchSession, addMessage, setUploading, setUploadedImage, clearImage, clearChat } = chatSlice.actions;
export default chatSlice.reducer;
