export interface Message {
    id: string;
    role: 'user' | 'ai';
    content: string;
    timestamp: number;
    isLoading?: boolean;
    intent?: number;
    coordinates?: number[][][];
    boxes?: number[][];
    imageUrl?: string;
    isAnimating?: boolean;
}

export interface Session {
    id: string;
    title: string;
    createdAt: number;
    lastMessageAt: number;
    preview: string;
}

export interface SessionImageData {
    url: string;
    metadata: ImageMetadata;
}

export interface ChatState {
    sessions: Session[];
    currentSessionId: string | null;
    messages: Record<string, Message[]>; // Map sessionId to messages
    sessionImages: Record<string, SessionImageData | null>; // Map sessionId to image data
    isUploading: boolean;
}

export interface ImageMetadata {
    name: string;
    size: number;
    type: string;
    originalSize?: number;
    width?: number;
    height?: number;
    coordinates?: {
        lat: number;
        lng: number;
    };
}
