import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic, StopCircle } from 'lucide-react';
import { useAppSelector, useAppDispatch } from '@/lib/hooks';
import { addMessage } from '@/lib/features/chat/chatSlice';
import { useSendMessageMutation } from '@/lib/features/api/apiSlice';
import { Message } from '@/types';
import { v4 as uuidv4 } from 'uuid';
import MessageBubble from './MessageBubble';
import { cn } from '@/lib/utils';

const ChatWindow: React.FC = () => {
    const dispatch = useAppDispatch();
    const { currentSessionId, messages, sessionImages } = useAppSelector((state) => state.chat);
    const [inputValue, setInputValue] = useState('');
    const [isListening, setIsListening] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const [sendMessage, { isLoading: isApiLoading }] = useSendMessageMutation();

    const currentMessages = currentSessionId ? messages[currentSessionId] || [] : [];
    const uploadedImage = currentSessionId ? sessionImages[currentSessionId]?.url || null : null;

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [currentMessages]);

    const handleSendMessage = async (e?: React.FormEvent) => {
        e?.preventDefault();
        if (!inputValue.trim() || !currentSessionId) return;

        const userMsg: Message = {
            id: uuidv4(),
            role: 'user',
            content: inputValue,
            timestamp: Date.now(),
        };

        dispatch(addMessage({ sessionId: currentSessionId, message: userMsg }));
        setInputValue('');

        const aiLoadingMsg: Message = {
            id: 'loading-skeleton',
            role: 'ai',
            content: '',
            timestamp: Date.now(),
            isLoading: true,
        };
        dispatch(addMessage({ sessionId: currentSessionId, message: aiLoadingMsg }));

        try {
            const formData = new FormData();
            formData.append('question', userMsg.content);

            if (uploadedImage) {
                const response = await fetch(uploadedImage);
                const blob = await response.blob();
                formData.append('file', blob, 'image.jpg');
            } else {
                const errorMsg: Message = {
                    id: uuidv4(),
                    role: 'ai',
                    content: "Please upload an image first.",
                    timestamp: Date.now(),
                };
                dispatch(addMessage({ sessionId: currentSessionId, message: errorMsg }));
                return;
            }

            const response = await sendMessage(formData).unwrap();
            const aiContent = response.outputs?.answer || response.outputs?.result || "Analysis complete.";

            const aiResponse: Message = {
                id: uuidv4(),
                role: 'ai',
                content: typeof aiContent === 'string' ? aiContent : JSON.stringify(aiContent),
                timestamp: Date.now(),
            };

            dispatch(addMessage({ sessionId: currentSessionId, message: aiResponse }));
        } catch (error) {
            console.error("Failed to send message:", error);
            const errorMsg: Message = {
                id: uuidv4(),
                role: 'ai',
                content: "Sorry, I encountered an error processing your request.",
                timestamp: Date.now(),
            };
            dispatch(addMessage({ sessionId: currentSessionId, message: errorMsg }));
        }
    };

    const toggleSpeech = () => {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
            const recognition = new SpeechRecognition();
            recognition.continuous = false;
            recognition.interimResults = false;

            if (isListening) {
                setIsListening(false);
            } else {
                recognition.start();
                setIsListening(true);

                recognition.onresult = (event: any) => {
                    const transcript = event.results[0][0].transcript;
                    setInputValue(prev => prev + (prev ? ' ' : '') + transcript);
                    setIsListening(false);
                };

                recognition.onerror = () => {
                    setIsListening(false);
                };

                recognition.onend = () => {
                    setIsListening(false);
                };
            }
        } else {
            alert("Speech recognition not supported in this browser.");
        }
    };

    if (!currentSessionId) {
        return (
            <div className="h-full flex items-center justify-center text-gray-500">
                Select or start a new chat.
            </div>
        );
    }

    const displayMessages = currentMessages.filter((m, index) => {
        if (m.id === 'loading-skeleton') {
            return index === currentMessages.length - 1;
        }
        return true;
    });

    return (
        <div className="flex flex-col h-full relative">
            <div className="flex-1 overflow-y-auto p-4 space-y-6 no-scrollbar pb-24">
                {displayMessages.length === 0 && !uploadedImage && (
                    <div className="text-center text-gray-500 mt-20">
                        <p>Upload an image to start analyzing.</p>
                    </div>
                )}

                {displayMessages.map((msg, idx) => (
                    <MessageBubble key={msg.id || idx} message={msg} />
                ))}
                <div ref={messagesEndRef} />
            </div>

            <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-deep-space-blue via-deep-space-blue to-transparent">
                {isListening && (
                    <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
                        <div className="relative">
                            <div className="absolute inset-0 bg-vibrant-teal/30 rounded-full animate-ping blur-xl scale-150"></div>
                            <div className="absolute inset-0 bg-vibrant-teal/20 rounded-full animate-pulse blur-lg scale-125"></div>
                        </div>
                    </div>
                )}

                <form
                    onSubmit={handleSendMessage}
                    className={cn(
                        "relative flex items-center gap-2 bg-white/5 border rounded-2xl p-2 backdrop-blur-md transition-all shadow-lg z-20",
                        isListening ? "border-vibrant-teal/50 bg-deep-space-blue/80" : "border-white/10 focus-within:bg-white/10 focus-within:border-white/20"
                    )}
                >
                    <button
                        type="button"
                        onClick={toggleSpeech}
                        className={cn(
                            "p-3 rounded-xl transition-all relative overflow-hidden",
                            isListening ? "text-white bg-red-500/80 hover:bg-red-600" : "hover:bg-white/10 text-gray-400 hover:text-white"
                        )}
                    >
                        {isListening ? (
                            <div className="relative z-10 flex items-center justify-center">
                                <div className="absolute inset-0 bg-white/20 animate-pulse rounded-full"></div>
                                <StopCircle className="w-5 h-5" />
                            </div>
                        ) : (
                            <Mic className="w-5 h-5" />
                        )}
                    </button>

                    {isListening ? (
                        <div className="flex-1 text-center text-vibrant-teal font-medium animate-pulse">
                            Listening...
                        </div>
                    ) : (
                        <input
                            type="text"
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            placeholder={uploadedImage ? "Ask about the image..." : "Upload an image first..."}
                            className="flex-1 bg-transparent border-none outline-none text-white placeholder-gray-500 px-2"
                            disabled={!uploadedImage && displayMessages.length === 0}
                        />
                    )}

                    <button
                        type="submit"
                        disabled={!inputValue.trim() || isApiLoading}
                        className="p-3 bg-vibrant-teal hover:bg-teal-400 text-deep-space-blue rounded-xl font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <Send className="w-5 h-5" />
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ChatWindow;
