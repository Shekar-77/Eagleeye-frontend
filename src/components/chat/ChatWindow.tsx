import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic, StopCircle, Bot } from 'lucide-react';
import { useAppSelector, useAppDispatch } from '@/lib/hooks';
import { addMessage, setSessionHistory } from '@/lib/features/chat/chatSlice';
import { useSendMessageMutation, useGetChatHistoryQuery } from '@/lib/features/api/apiSlice';
import { Message } from '@/types';
import { v4 as uuidv4 } from 'uuid';
import MessageBubble from './MessageBubble';
import { cn } from '@/lib/utils';

const ChatWindow: React.FC = () => {
    const dispatch = useAppDispatch();
    const { currentSessionId, messages, sessionImages } = useAppSelector((state) => state.chat);
    const [inputValue, setInputValue] = useState('');
    const [isListening, setIsListening] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const recognitionRef = useRef<any>(null);
    const speechTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    const [sendMessage, { isLoading: isApiLoading }] = useSendMessageMutation();
    const { data: historyData, isSuccess: isHistoryLoaded, isLoading: isHistoryLoading } = useGetChatHistoryQuery(currentSessionId || '', {
        skip: !currentSessionId
    });

    useEffect(() => {
        if (isHistoryLoaded && historyData && currentSessionId) {
            console.log("History Data Fetched:", historyData);

            let apiMessages: any[] = [];
            let apiImage: string | null = null;

            // Handle different response structures
            if (Array.isArray(historyData)) {
                apiMessages = historyData;
            } else if (historyData.messages && Array.isArray(historyData.messages)) {
                apiMessages = historyData.messages;
                apiImage = historyData.image || null;
            } else if (historyData.chat_history && Array.isArray(historyData.chat_history)) {
                apiMessages = historyData.chat_history;
                apiImage = historyData.image || null;
            }

            const formattedMessages: Message[] = apiMessages.map((msg: any) => {
                // Robust content extraction
                let content = '';
                if (typeof msg === 'string') {
                    content = msg;
                } else if (typeof msg.content === 'string') {
                    content = msg.content;
                } else if (typeof msg.text === 'string') {
                    content = msg.text;
                } else if (msg.data && typeof msg.data.content === 'string') {
                    content = msg.data.content; // Handle LangChain style
                } else if (msg.message && typeof msg.message === 'string') {
                    content = msg.message;
                }

                // Robust role extraction
                let role: 'user' | 'ai' = 'user';
                const rawRole = msg.role || msg.type || (msg.data && msg.data.type);
                if (rawRole === 'ai' || rawRole === 'assistant' || rawRole === 'model') {
                    role = 'ai';
                }

                return {
                    id: msg.id || uuidv4(),
                    role: role,
                    content: content,
                    timestamp: msg.timestamp ? new Date(msg.timestamp).getTime() : Date.now(),
                };
            });

            console.log("Formatted Messages:", formattedMessages);

            // Dispatch if we have messages or an image
            if (formattedMessages.length > 0 || apiImage) {
                dispatch(setSessionHistory({
                    sessionId: currentSessionId,
                    messages: formattedMessages,
                    image: apiImage
                }));
            }
        }
    }, [historyData, isHistoryLoaded, currentSessionId, dispatch]);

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
            formData.append('session_id', currentSessionId); // Add session_id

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

            if (isListening) {
                if (recognitionRef.current) {
                    recognitionRef.current.stop();
                    recognitionRef.current = null;
                }
                setIsListening(false);
                setIsSpeaking(false);
            } else {
                const recognition = new SpeechRecognition();
                recognition.continuous = false;
                recognition.interimResults = true;
                recognition.lang = 'en-US';

                recognitionRef.current = recognition;

                let finalTranscript = '';

                recognition.onresult = (event: any) => {
                    setIsSpeaking(true);
                    if (speechTimeoutRef.current) clearTimeout(speechTimeoutRef.current);
                    speechTimeoutRef.current = setTimeout(() => setIsSpeaking(false), 500);

                    let interimTranscript = '';
                    for (let i = event.resultIndex; i < event.results.length; ++i) {
                        if (event.results[i].isFinal) {
                            finalTranscript += event.results[i][0].transcript;
                        } else {
                            interimTranscript += event.results[i][0].transcript;
                        }
                    }
                    setInputValue(finalTranscript + interimTranscript);
                };

                recognition.onerror = (event: any) => {
                    console.error("Speech recognition error", event.error);
                    setIsListening(false);
                    setIsSpeaking(false);
                    recognitionRef.current = null;
                };

                recognition.onend = () => {
                    setIsListening(false);
                    setIsSpeaking(false);
                    recognitionRef.current = null;

                    if (finalTranscript.trim()) {
                        setTimeout(() => {
                            const form = document.querySelector('form');
                            if (form) form.requestSubmit();
                        }, 100);
                    }
                };

                recognition.start();
                setIsListening(true);
            }
        } else {
            alert("Speech recognition not supported in this browser.");
        }
    };

    if (!currentSessionId) {
        return (
            <div className="h-full flex items-center justify-center text-text-muted">
                Select or start a new chat.
            </div>
        );
    }

    if (isHistoryLoading) {
        return (
            <div className="h-full flex items-center justify-center text-vibrant-teal">
                <div className="flex flex-col items-center gap-3">
                    <div className="w-10 h-10 border-4 border-vibrant-teal border-t-transparent rounded-full animate-spin" />
                    <p className="text-sm font-medium animate-pulse">Loading chat history...</p>
                </div>
            </div>
        );
    }

    const displayMessages = currentMessages.filter((m, index) => {
        if (m.id === 'loading-skeleton') {
            return index === currentMessages.length - 1;
        }
        return m.content && m.content.trim().length > 0;
    });

    return (
        <div className="flex flex-col h-full relative bg-bg-primary">
            <div className="flex-1 overflow-y-auto p-4 space-y-6 no-scrollbar pb-24">
                {displayMessages.length === 0 && (
                    <div className="h-full flex flex-col items-center justify-center text-center p-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                        <div className="w-20 h-20 bg-vibrant-teal/10 rounded-full flex items-center justify-center mb-6">
                            <div className="w-12 h-12 bg-vibrant-teal/20 rounded-full flex items-center justify-center animate-pulse">
                                <Bot className="w-6 h-6 text-vibrant-teal" />
                            </div>
                        </div>
                        <h2 className="text-xl md:text-2xl font-bold text-text-primary mb-2">
                            {uploadedImage ? "Ready to Analyze" : "Welcome to GeoNLI"}
                        </h2>
                        <p className="text-sm md:text-base text-text-secondary max-w-md mb-8">
                            {uploadedImage
                                ? "Ask me anything about the satellite image you just uploaded."
                                : "Upload a satellite image to start analyzing geospatial data with AI."}
                        </p>
                        {!uploadedImage && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-lg w-full">
                                <div className="p-3 bg-bg-secondary border border-border-base rounded-xl text-xs md:text-sm text-text-muted text-left">
                                    "Identify water bodies in this image"
                                </div>
                                <div className="p-3 bg-bg-secondary border border-border-base rounded-xl text-xs md:text-sm text-text-muted text-left">
                                    "Calculate the green cover percentage"
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {displayMessages.map((msg, idx) => (
                    <MessageBubble key={msg.id || idx} message={msg} />
                ))}
                <div ref={messagesEndRef} />
            </div>

            <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-bg-primary via-bg-primary to-transparent">
                {isListening && (
                    <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
                        <div className="relative">
                            <div className={cn(
                                "absolute inset-0 bg-vibrant-teal/30 rounded-full blur-xl transition-all duration-300",
                                isSpeaking ? "animate-ping scale-150" : "animate-pulse scale-110"
                            )}></div>
                            <div className={cn(
                                "absolute inset-0 bg-vibrant-teal/20 rounded-full blur-lg transition-all duration-300",
                                isSpeaking ? "animate-pulse scale-125" : "scale-100"
                            )}></div>
                        </div>
                    </div>
                )}

                {isListening && inputValue && (
                    <div className="absolute bottom-full left-4 right-4 mb-4 p-4 bg-bg-secondary/90 backdrop-blur-md border border-vibrant-teal/30 rounded-xl shadow-lg animate-in fade-in slide-in-from-bottom-2 z-30 max-h-40 overflow-y-auto">
                        <p className="text-sm md:text-base text-text-primary font-medium leading-relaxed">
                            {inputValue}
                            <span className="inline-block w-2 h-4 ml-1 bg-vibrant-teal animate-pulse align-middle"></span>
                        </p>
                    </div>
                )}

                <form
                    onSubmit={handleSendMessage}
                    className={cn(
                        "relative flex items-center gap-2 bg-bg-tertiary border rounded-2xl p-2 backdrop-blur-md transition-all shadow-lg z-20",
                        isListening ? "border-vibrant-teal/50 bg-bg-secondary" : "border-border-base focus-within:bg-bg-secondary focus-within:border-border-base"
                    )}
                >
                    <button
                        type="button"
                        onClick={toggleSpeech}
                        className={cn(
                            "p-3 rounded-xl transition-all relative overflow-hidden",
                            isListening ? "text-white bg-red-500/80 hover:bg-red-600" : "hover:bg-bg-tertiary text-text-muted hover:text-text-primary"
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

                    <div className="flex-1 relative flex items-center">
                        <input
                            type="text"
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            placeholder={isListening ? (isSpeaking ? "Speaking..." : "Listening...") : (uploadedImage ? "Ask about the image..." : "Upload an image first...")}
                            className="w-full bg-transparent border-none outline-none text-xs md:text-sm text-text-primary placeholder-text-muted px-2 pr-24"
                            disabled={!isListening && !uploadedImage && displayMessages.length === 0}
                        />

                        {isListening && (
                            <div className="absolute right-2 flex items-center gap-1 h-6 pointer-events-none">
                                {[...Array(5)].map((_, i) => (
                                    <div
                                        key={i}
                                        className={cn(
                                            "w-1 bg-vibrant-teal rounded-full transition-all duration-200",
                                            isSpeaking ? "animate-wave" : "h-1.5 animate-pulse"
                                        )}
                                        style={{
                                            animationDelay: `${i * 0.1}s`,
                                            height: isSpeaking ? undefined : '4px'
                                        }}
                                    />
                                ))}
                            </div>
                        )}
                    </div>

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
