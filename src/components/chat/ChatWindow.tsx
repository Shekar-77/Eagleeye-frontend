import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic, StopCircle, Sparkles } from 'lucide-react';
import { useAppSelector, useAppDispatch } from '@/lib/hooks';
import { addMessage, setSessionHistory } from '@/lib/features/chat/chatSlice';
import { useSendMessageMutation, useGetChatHistoryQuery } from '@/lib/features/api/apiSlice';
import { Message } from '@/types';
import { v4 as uuidv4 } from 'uuid';
import MessageBubble from './MessageBubble';
import { cn } from '@/lib/utils';
import Image from 'next/image';

const ChatWindow: React.FC = () => {
    const dispatch = useAppDispatch();
    const { currentSessionId, messages, sessionImages } = useAppSelector((state) => state.chat);
    const [inputValue, setInputValue] = useState('');
    const [isListening, setIsListening] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const recognitionRef = useRef<any>(null);
    const speechTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const [showLoadingVideo, setShowLoadingVideo] = useState(false);
    const [videoCompleted, setVideoCompleted] = useState(false);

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

    // Show the loading video overlay when the API call starts.
    useEffect(() => {
        if (isApiLoading) {
            setShowLoadingVideo(true);
            setVideoCompleted(false);
        } else {
            // If the API finished, hide the video (if still showing)
            setShowLoadingVideo(false);
            setVideoCompleted(false);
        }
    }, [isApiLoading]);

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
            content: 'Hang on, I am thinking...',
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
            <div className="h-full flex items-center justify-center relative overflow-hidden">
                {/* Animated background particles */}
                <div className="absolute inset-0 opacity-30">
                    <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-vibrant-teal rounded-full animate-ping" style={{ animationDuration: '3s' }} />
                    <div className="absolute top-3/4 right-1/3 w-1.5 h-1.5 bg-electric-blue rounded-full animate-ping" style={{ animationDuration: '2.5s', animationDelay: '0.5s' }} />
                    <div className="absolute bottom-1/4 left-2/3 w-2 h-2 bg-vibrant-teal rounded-full animate-ping" style={{ animationDuration: '2s', animationDelay: '1s' }} />
                </div>

                <div className="flex flex-col items-center gap-6 z-10">
                    <div className="relative">
                        {/* Outer glow rings */}
                        <div className="absolute inset-0 rounded-full bg-vibrant-teal/20 animate-ping" style={{ animationDuration: '2s' }} />
                        <div className="absolute -inset-2 rounded-full bg-gradient-to-r from-vibrant-teal/30 to-electric-blue/30 blur-md animate-pulse" />

                        {/* Main mascot container */}
                        <div className="relative w-24 h-24 bg-gradient-to-br from-vibrant-teal/30 to-electric-blue/20 rounded-full flex items-center justify-center shadow-[0_0_40px_rgba(0,229,255,0.4)]">
                            <Image
                                src="/eagleye.png"
                                alt="EagleYe"
                                width={72}
                                height={72}
                                className="rounded-full animate-bounce drop-shadow-[0_0_20px_rgba(0,229,255,0.6)]"
                            />
                        </div>

                        {/* Spinning loader ring */}
                        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-vibrant-teal border-r-vibrant-teal animate-spin" style={{ animationDuration: '1.5s' }} />

                        {/* Sparkle effects */}
                        <Sparkles className="absolute -top-2 -right-2 w-6 h-6 text-vibrant-teal animate-pulse" />
                        <Sparkles className="absolute -bottom-2 -left-2 w-5 h-5 text-electric-blue animate-pulse" style={{ animationDelay: '0.7s' }} />
                    </div>

                    <div className="relative">
                        {/* Speech bubble pointer */}
                        <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-0 h-0 border-l-8 border-r-8 border-b-8 border-l-transparent border-r-transparent border-b-vibrant-teal/40"></div>

                        {/* Message bubble */}
                        <div className="relative p-4 px-6 bg-gradient-to-br from-bg-secondary to-bg-tertiary border-2 border-vibrant-teal/40 rounded-2xl shadow-[0_0_30px_rgba(0,229,255,0.2)] backdrop-blur-sm">
                            <p className="text-text-primary text-base font-medium animate-pulse">
                                let me load our previous chats
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    const displayMessages = currentMessages.filter((m, index) => {
        if (m.id === 'loading-skeleton') {
            // Only show loading skeleton after video completes (or if video is not showing)
            return index === currentMessages.length - 1 && (!showLoadingVideo || videoCompleted);
        }
        return m.content && m.content.trim().length > 0;
    });

    return (
        <div className="flex flex-col h-full relative bg-bg-primary">
            <div className="flex-1 overflow-y-auto p-4 space-y-6 no-scrollbar pb-24">
                {displayMessages.length === 0 && (
                    <div className="h-full flex flex-col items-center justify-center text-center p-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                        <div className="relative mb-8 group">
                            {/* Speech Bubble - Shows on hover only */}
                            <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-80 opacity-0 group-hover:opacity-100 group-hover:-translate-y-4 transition-all duration-500 z-10">
                                <div className="relative bg-gradient-to-br from-vibrant-teal/25 to-electric-blue/25 backdrop-blur-xl border-2 border-vibrant-teal/60 rounded-2xl p-4 shadow-[0_0_50px_rgba(0,229,255,0.5)]">
                                    <p className="text-sm font-medium text-text-primary leading-relaxed text-center">
                                        <span className="text-vibrant-teal font-bold text-base">Hello! I am Eagle<span className="lowercase">y</span>e</span>
                                        <span className="block mt-1">your personal assistant for remote sensing.</span>
                                        <span className="block mt-2 text-electric-blue font-semibold">Want me to answer any query?</span>
                                    </p>
                                    {/* Speech bubble pointer */}
                                    <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[16px] border-r-[16px] border-t-[16px] border-l-transparent border-r-transparent border-t-vibrant-teal/60"></div>
                                    <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[14px] border-r-[14px] border-t-[14px] border-l-transparent border-r-transparent border-t-vibrant-teal/25 backdrop-blur-xl"></div>
                                </div>
                            </div>

                            {/* EagleYe Mascot */}
                            <div className="relative w-40 h-40">
                                <div className="absolute inset-0 bg-gradient-to-br from-vibrant-teal/30 to-vibrant-teal/10 rounded-full animate-pulse" />
                                <div className="absolute inset-3 bg-gradient-to-br from-vibrant-teal/20 to-transparent rounded-full animate-ping" style={{ animationDuration: '2s' }} />
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <Image
                                        src="/eagleye.png"
                                        alt="EagleYe"
                                        width={140}
                                        height={140}
                                        className="rounded-full group-hover:scale-110 group-hover:rotate-12 transition-all duration-500 cursor-pointer drop-shadow-[0_0_25px_rgba(0,229,255,0.6)]"
                                        priority
                                    />
                                </div>
                                <Sparkles className="absolute -top-3 -right-3 w-8 h-8 text-vibrant-teal animate-pulse" />
                                <Sparkles className="absolute -bottom-2 -left-2 w-6 h-6 text-electric-blue animate-pulse" style={{ animationDelay: '0.5s' }} />
                                <Sparkles className="absolute top-5 -left-4 w-5 h-5 text-vibrant-teal animate-pulse" style={{ animationDelay: '1s' }} />
                            </div>
                        </div>
                        <h2 className="text-xl md:text-2xl font-bold text-text-primary mb-2 animate-in slide-in-from-bottom-2 duration-700">
                            {uploadedImage ? "🎯 Ready to Analyze" : "👋 Welcome to GeoNLI"}
                        </h2>
                        <p className="text-sm md:text-base text-text-secondary max-w-md mb-8 animate-in slide-in-from-bottom-3 duration-700">
                            {uploadedImage
                                ? "Ask me anything about the satellite image you just uploaded. I'm ready to help! 🚀"
                                : "Upload a satellite image to start analyzing geospatial data with AI. Let's explore together! 🌍"}
                        </p>
                        {!uploadedImage && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-lg w-full animate-in fade-in slide-in-from-bottom-4 duration-700">
                                <div className="p-3 bg-gradient-to-br from-bg-secondary to-bg-tertiary border-2 border-border-base rounded-xl text-xs md:text-sm text-text-muted text-left hover:border-vibrant-teal/50 hover:scale-105 hover:shadow-[0_0_20px_rgba(0,229,255,0.2)] transition-all duration-300 cursor-pointer group">
                                    <span className="group-hover:text-vibrant-teal transition-colors">💧 "Identify water bodies in this image"</span>
                                </div>
                                <div className="p-3 bg-gradient-to-br from-bg-secondary to-bg-tertiary border-2 border-border-base rounded-xl text-xs md:text-sm text-text-muted text-left hover:border-vibrant-teal/50 hover:scale-105 hover:shadow-[0_0_20px_rgba(0,229,255,0.2)] transition-all duration-300 cursor-pointer group">
                                    <span className="group-hover:text-vibrant-teal transition-colors">🌳 "Calculate the green cover percentage"</span>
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

            {/* Loading video overlay (plays once while waiting for API) */}
            {showLoadingVideo && !videoCompleted && (
                <div className="absolute inset-0 z-40 flex items-center justify-center bg-bg-primary/80 backdrop-blur-sm">
                    <video
                        className="w-72 h-72 rounded-xl shadow-2xl"
                        autoPlay
                        muted
                        playsInline
                        onEnded={() => {
                            setShowLoadingVideo(false);
                            setVideoCompleted(true);
                        }}
                    >
                        <source src="/loading.mp4" type="video/mp4" />
                        <source src="/entry.mp4" type="video/mp4" />
                        Your browser does not support the video tag.
                    </video>
                </div>
            )}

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
                        className="p-3 bg-gradient-to-br from-vibrant-teal to-teal-400 hover:from-teal-400 hover:to-vibrant-teal text-deep-space-blue rounded-xl font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:scale-110 hover:rotate-12 hover:shadow-[0_0_20px_rgba(0,229,255,0.5)] active:scale-95"
                    >
                        <Send className="w-5 h-5" />
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ChatWindow;
