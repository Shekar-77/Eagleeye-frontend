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
        createSession: (state, action: PayloadAction<string | undefined>) => {
            const newSession: Session = {
                id: action.payload || uuidv4(),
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
        },
        deleteSession: (state, action: PayloadAction<string>) => {
            const sessionIdToDelete = action.payload;

            // Remove session data
            state.sessions = state.sessions.filter(s => s.id !== sessionIdToDelete);
            delete state.messages[sessionIdToDelete];
            delete state.sessionImages[sessionIdToDelete];

            // If deleted session was active, switch to another one
            if (state.currentSessionId === sessionIdToDelete) {
                if (state.sessions.length > 0) {
                    state.currentSessionId = state.sessions[0].id;
                } else {
                    // If no sessions left, create a new one
                    const newSession: Session = {
                        id: uuidv4(),
                        title: 'New Chat',
                        createdAt: Date.now(),
                        lastMessageAt: Date.now(),
                        preview: 'Start a new conversation...',
                    };
                    state.sessions.push(newSession);
                    state.currentSessionId = newSession.id;
                    state.messages[newSession.id] = [];
                    state.sessionImages[newSession.id] = null;
                }
            }
        },
        setSessionHistory: (state, action: PayloadAction<{ sessionId: string; messages: Message[]; image: string | null }>) => {
            const { sessionId, messages, image } = action.payload;
            state.messages[sessionId] = messages;
            if (image) {
                state.sessionImages[sessionId] = {
                    url: image,
                    metadata: {
                        name: 'History Image',
                        size: 0,
                        type: 'image/jpeg',
                        width: 0,
                        height: 0
                    }
                };
            } else {
                state.sessionImages[sessionId] = null;
            }
        },
        setSessions: (state, action: PayloadAction<Session[]>) => {
            state.sessions = action.payload;
            // Ensure currentSessionId is valid or set to first available
            if (state.sessions.length > 0 && !state.sessions.find(s => s.id === state.currentSessionId)) {
                state.currentSessionId = state.sessions[0].id;
            }
        },
        updateMessage: (state, action: PayloadAction<{
            sessionId: string;
            messageId: string;
            updates: Partial<Message>;
        }>) => {
            const { sessionId, messageId, updates } = action.payload;
            const messageIndex = state.messages[sessionId]?.findIndex(m => m.id === messageId);
            if (messageIndex !== -1) {
                state.messages[sessionId][messageIndex] = {
                    ...state.messages[sessionId][messageIndex],
                    ...updates
                };
            }
        },
        hydrateChat: (state, action: PayloadAction<ChatState>) => {
            return { ...state, ...action.payload, isUploading: false };
        }
    },
});

export const { createSession, switchSession, addMessage, setUploading, setUploadedImage, clearImage, clearChat, deleteSession, setSessionHistory, setSessions, updateMessage, hydrateChat } = chatSlice.actions;
export default chatSlice.reducer;
