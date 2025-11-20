import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic, StopCircle, Bot } from 'lucide-react';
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
    const recognitionRef = useRef<any>(null);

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

            if (isListening) {
                if (recognitionRef.current) {
                    recognitionRef.current.stop();
                    recognitionRef.current = null;
                }
                setIsListening(false);
            } else {
                const recognition = new SpeechRecognition();
                recognition.continuous = true;
                recognition.interimResults = true;
                recognition.lang = 'en-US';

                recognitionRef.current = recognition;

                // Capture current input value to append to
                const startValue = inputValue;

                recognition.onresult = (event: any) => {
                    let transcript = '';
                    for (let i = 0; i < event.results.length; ++i) {
                        transcript += event.results[i][0].transcript;
                    }
                    // Update input with initial value + new transcript
                    setInputValue(startValue + (startValue ? ' ' : '') + transcript);
                };

                recognition.onerror = (event: any) => {
                    console.error("Speech recognition error", event.error);
                    setIsListening(false);
                    recognitionRef.current = null;
                };

                recognition.onend = () => {
                    setIsListening(false);
                    recognitionRef.current = null;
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

    const displayMessages = currentMessages.filter((m, index) => {
        if (m.id === 'loading-skeleton') {
            return index === currentMessages.length - 1;
        }
        return true;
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
                        <h2 className="text-2xl font-bold text-text-primary mb-2">
                            {uploadedImage ? "Ready to Analyze" : "Welcome to GeoNLI"}
                        </h2>
                        <p className="text-text-secondary max-w-md mb-8">
                            {uploadedImage
                                ? "Ask me anything about the satellite image you just uploaded."
                                : "Upload a satellite image to start analyzing geospatial data with AI."}
                        </p>
                        {!uploadedImage && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-lg w-full">
                                <div className="p-3 bg-bg-secondary border border-border-base rounded-xl text-sm text-text-muted text-left">
                                    "Identify water bodies in this image"
                                </div>
                                <div className="p-3 bg-bg-secondary border border-border-base rounded-xl text-sm text-text-muted text-left">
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
                            <div className="absolute inset-0 bg-vibrant-teal/30 rounded-full animate-ping blur-xl scale-150"></div>
                            <div className="absolute inset-0 bg-vibrant-teal/20 rounded-full animate-pulse blur-lg scale-125"></div>
                        </div>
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
                            className="flex-1 bg-transparent border-none outline-none text-text-primary placeholder-text-muted px-2"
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
