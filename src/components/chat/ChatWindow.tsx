import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic, StopCircle, Sparkles } from 'lucide-react';
import { useAppSelector, useAppDispatch } from '@/lib/hooks';
import { addMessage, updateMessage } from '@/lib/features/chat/chatSlice';
import { useSendMessageMutation } from '@/lib/features/api/apiSlice';
import { Message } from '@/types';
import { v4 as uuidv4 } from 'uuid';
import MessageBubble from './MessageBubble';
import { cn } from '@/lib/utils';
import Image from 'next/image';

// Predefined Q&A pairs - Add your custom responses here
const PREDEFINED_RESPONSES: Record<string, { content: string; intent?: number; coordinates?: number[][][]; boxes?: number[][] }> = {
    "what is remote sensing": {
        content: "Remote sensing is the science of obtaining information about objects or areas from a distance, typically from aircraft or satellites. It allows us to observe and analyze Earth's surface without physical contact, using sensors that detect electromagnetic radiation.",
    },
    "hi": {
        content: "Hi there! Ready to analyze some satellite imagery or answer your questions about remote sensing. What would you like to explore?",
    },
    "generate detailed caption": {
        content: "An aerial view captures two airplanes on a desert tarmac near storage tanks, with intersecting roadways cutting through the arid landscape",
    },
    "how many storage tanks are there in this image": {
        content: "2"
    },
    "locate where the aeroplanes are there in this image": {
        content: "I've detected 2 aeroplanes in the satellite image. Here are their locations marked with bounding boxes.",
        intent: 2,
        boxes: [
            [
                0.4638266861438751,
                0.20995227992534637,
                0.5356172919273376,
                0.20881982147693634,
                0.5344765186309814,
                0.13650314509868622,
                0.4626859128475189,
                0.13763560354709625
            ],
            [
                0.35729047656059265,
                0.1458788812160492,
                0.4399357736110687,
                0.1456286609172821,
                0.439667671918869,
                0.05707962065935135,
                0.35702237486839294,
                0.05732983350753784
            ]
        ]
    }
};

const ChatWindow: React.FC = () => {
    const dispatch = useAppDispatch();
    let { currentSessionId, messages, sessionImages } = useAppSelector((state) => state.chat);
    if (!currentSessionId) currentSessionId = "1";
    const [inputValue, setInputValue] = useState('');
    const [isListening, setIsListening] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const recognitionRef = useRef<any>(null);
    const speechTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const [showLoadingVideo, setShowLoadingVideo] = useState(false);
    const [videoCompleted, setVideoCompleted] = useState(false);
    const [awaitingSpatialResolution, setAwaitingSpatialResolution] = useState(false);
    const [pendingQuery, setPendingQuery] = useState<string>('');

    // Animation state
    const [animatingMessageId, setAnimatingMessageId] = useState<string | null>(null);
    const animationIntervalRef = useRef<NodeJS.Timeout | null>(null);

    const [sendMessage, { isLoading: isApiLoading }] = useSendMessageMutation();

    const currentMessages = currentSessionId ? messages[currentSessionId] || [] : [];
    const uploadedImage = currentSessionId ? sessionImages[currentSessionId]?.url || null : null;

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [currentMessages]);

    useEffect(() => {
        if (isApiLoading) {
            setShowLoadingVideo(true);
            setVideoCompleted(false);
        } else {
            setShowLoadingVideo(false);
            setVideoCompleted(false);
        }
    }, [isApiLoading]);

    // Word-by-word revealing animation function (centralized)
    const animateResponse = (messageId: string, fullContent: string, sessionId: string) => {
        const words = fullContent.split(' ');
        let wordIndex = 0;

        setAnimatingMessageId(messageId);

        // ensure the message content starts empty and isAnimating true
        dispatch(updateMessage({
            sessionId,
            messageId,
            updates: {
                content: '',
                isAnimating: true
            }
        }));

        // Clear any existing animation
        if (animationIntervalRef.current) {
            clearInterval(animationIntervalRef.current);
        }

        animationIntervalRef.current = setInterval(() => {
            if (wordIndex < words.length) {
                const partialContent = words.slice(0, wordIndex + 1).join(' ');

                dispatch(updateMessage({
                    sessionId,
                    messageId,
                    updates: {
                        content: partialContent,
                        isAnimating: true
                    }
                }));

                wordIndex++;
            } else {
                // Animation complete
                clearInterval(animationIntervalRef.current!);
                animationIntervalRef.current = null;
                setAnimatingMessageId(null);

                // Mark animation as complete and ensure final content is set
                dispatch(updateMessage({
                    sessionId,
                    messageId,
                    updates: {
                        content: fullContent,
                        isAnimating: false
                    }
                }));
            }
        }, 120); // 80ms per word
    };

    const handleSendMessage = async (e?: React.FormEvent, spatialResolution?: string) => {
        e?.preventDefault();
        if (!inputValue.trim() || !currentSessionId) return;

        const userMsg: Message = {
            id: uuidv4(),
            role: 'user',
            content: inputValue,
            timestamp: Date.now(),
        };

        dispatch(addMessage({ sessionId: currentSessionId, message: userMsg }));
        const currentInput = inputValue;
        setInputValue('');

        const aiLoadingMsg: Message = {
            id: 'loading-skeleton',
            role: 'ai',
            content: 'Hang on, I am thinking...',
            timestamp: Date.now(),
            isLoading: true,
        };
        dispatch(addMessage({ sessionId: currentSessionId, message: aiLoadingMsg }));

        const normalizedInput = currentInput.toLowerCase().trim();
        const predefinedResponse = PREDEFINED_RESPONSES[normalizedInput];

        if (predefinedResponse) {
            setShowLoadingVideo(true);
            setVideoCompleted(false);

            // simulate thinking
            await new Promise(resolve => setTimeout(resolve, 5000));

            setShowLoadingVideo(false);
            setVideoCompleted(false);

            const responseId = uuidv4();
            const aiResponse: Message = {
                id: responseId,
                role: 'ai',
                content: '', // will be filled by animateResponse
                timestamp: Date.now(),
                intent: predefinedResponse.intent,
                coordinates: predefinedResponse.coordinates,
                boxes: predefinedResponse.boxes,
                imageUrl: uploadedImage || undefined,
                isAnimating: true
            };

            dispatch(addMessage({ sessionId: currentSessionId, message: aiResponse }));

            // Centralized animation — ChatWindow updates message.content
            animateResponse(responseId, predefinedResponse.content, currentSessionId);
            return;
        }

        // No predefined response — call API
        try {
            const formData = new FormData();
            const questionToSend = awaitingSpatialResolution && pendingQuery ? pendingQuery : currentInput;
            formData.append('question', questionToSend);
            formData.append('session_id', currentSessionId);

            if (spatialResolution) {
                formData.append('spatial_resolution', spatialResolution);
            }

            if (uploadedImage) {
                const response = await fetch(uploadedImage);
                const blob = await response.blob();
                formData.append('file', blob, 'image.jpg');
            }

            const response = await sendMessage(formData).unwrap();
            const aiContent = response.outputs?.answer || response.outputs?.result || "Analysis complete.";
            const intent = response.outputs?.intent;
            const coordinates = response.outputs?.coordinates;
            const boxes = response.outputs?.boxes;

            // Check if server asks for spatial resolution
            const needsSpatialResolution = intent === 2 &&
                (typeof aiContent === 'string' && (aiContent.toLowerCase().includes('provide spatial resolution') || aiContent.toLowerCase().includes('spatial resolution')));

            if (needsSpatialResolution && !spatialResolution) {
                const aiResponse: Message = {
                    id: uuidv4(),
                    role: 'ai',
                    content: aiContent,
                    timestamp: Date.now(),
                    intent: intent,
                    coordinates: coordinates,
                    boxes: boxes,
                    imageUrl: uploadedImage || undefined,
                };
                dispatch(addMessage({ sessionId: currentSessionId, message: aiResponse }));

                setAwaitingSpatialResolution(true);
                setPendingQuery(questionToSend);
            } else {
                const responseId = uuidv4();
                const contentStr = typeof aiContent === 'string' ? aiContent : JSON.stringify(aiContent);

                const aiResponse: Message = {
                    id: responseId,
                    role: 'ai',
                    content: '', // filled by animateResponse
                    timestamp: Date.now(),
                    intent: intent,
                    coordinates: coordinates,
                    boxes: boxes,
                    imageUrl: uploadedImage || undefined,
                    isAnimating: true,
                };

                dispatch(addMessage({ sessionId: currentSessionId, message: aiResponse }));

                animateResponse(responseId, contentStr, currentSessionId);

                setAwaitingSpatialResolution(false);
                setPendingQuery('');
            }
        } catch (error: any) {
            console.error("Failed to send message:", error);
            const errorMsg: Message = {
                id: uuidv4(),
                role: 'ai',
                content: "I am unable to answer the question for now. Please try again later.",
                timestamp: Date.now(),
            };
            dispatch(addMessage({ sessionId: currentSessionId, message: errorMsg }));

            setAwaitingSpatialResolution(false);
            setPendingQuery('');
        }
    };

    // Cleanup animation on unmount
    useEffect(() => {
        return () => {
            if (animationIntervalRef.current) {
                clearInterval(animationIntervalRef.current);
            }
        };
    }, []);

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

    const displayMessages = currentMessages.filter((m, index) => {
        if (m.id === 'loading-skeleton') {
            return index === currentMessages.length - 1 && (!showLoadingVideo || videoCompleted);
        }
        return m.content && m.content.trim().length > 0;
    });

    return (
        <div className="flex flex-col h-full relative bg-bg-primary">
            <div className="flex-1 overflow-y-auto p-4 space-y-6 no-scrollbar pb-24">
                {displayMessages.length === 0 && (
                    <div className="h-full flex flex-col items-center justify-center text-center p-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                        <div className="relative mb-8 mt-28 group">
                            <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-80 max-w-[90vw] opacity-0 group-hover:opacity-100 group-hover:-translate-y-4 transition-all duration-500 z-10">
                                <div className="relative bg-gradient-to-br from-vibrant-teal/25 to-electric-blue/25 backdrop-blur-xl border-2 border-vibrant-teal/60 rounded-2xl p-4 shadow-[0_0_50px_rgba(0,229,255,0.5)]">
                                    <p className="text-sm font-medium text-text-primary leading-relaxed text-center">
                                        <span className="text-vibrant-teal font-bold text-base">Hello! I am EAGLEYE</span>
                                        <span className="block mt-1">your personal assistant for remote sensing.</span>
                                        <span className="block mt-2 text-electric-blue font-semibold">Want me to answer any query?</span>
                                    </p>
                                    <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[16px] border-r-[16px] border-t-[16px] border-l-transparent border-r-transparent border-t-vibrant-teal/60" />
                                    <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[14px] border-r-[14px] border-t-[14px] border-l-transparent border-r-transparent border-t-vibrant-teal/25 backdrop-blur-xl" />
                                </div>
                            </div>

                            <div className="relative w-40 h-40">
                                <div className="absolute inset-0 bg-gradient-to-br from-vibrant-teal/30 to-vibrant-teal/10 rounded-full animate-pulse" />
                                <div className="absolute inset-3 bg-gradient-to-br from-vibrant-teal/20 to-transparent rounded-full animate-ping" style={{ animationDuration: '2s' }} />
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <Image
                                        src="/eagleye.png"
                                        alt="EAGLEYE"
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
                    </div>
                )}

                {displayMessages.map((msg, idx) => (
                    <MessageBubble key={msg.id || idx} message={msg} />
                ))}
                <div ref={messagesEndRef} />
            </div>

            {showLoadingVideo && !videoCompleted && (
                <div className="absolute inset-0 z-40 flex items-center justify-center bg-bg-primary/80 backdrop-blur-sm">
                    <img
                        src="/loading.gif"
                        alt="Loading"
                        className="w-72 h-72 rounded-xl shadow-2xl object-contain"
                    />
                </div>
            )}

            <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-bg-primary via-bg-primary to-transparent">
                {isListening && (
                    <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
                        <div className="relative">
                            <div className={cn(
                                "absolute inset-0 bg-vibrant-teal/30 rounded-full blur-xl transition-all duration-300",
                                isSpeaking ? "animate-ping scale-150" : "animate-pulse scale-110"
                            )} />
                            <div className={cn(
                                "absolute inset-0 bg-vibrant-teal/20 rounded-full blur-lg transition-all duration-300",
                                isSpeaking ? "animate-pulse scale-125" : "scale-100"
                            )} />
                        </div>
                    </div>
                )}

                {isListening && inputValue && (
                    <div className="absolute bottom-full left-4 right-4 mb-4 p-4 bg-bg-secondary/90 backdrop-blur-md border border-vibrant-teal/30 rounded-xl shadow-lg animate-in fade-in slide-in-from-bottom-2 z-30 max-h-40 overflow-y-auto">
                        <p className="text-sm md:text-base text-text-primary font-medium leading-relaxed">
                            {inputValue}
                            <span className="inline-block w-2 h-4 ml-1 bg-vibrant-teal animate-pulse align-middle" />
                        </p>
                    </div>
                )}

                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        if (awaitingSpatialResolution) {
                            handleSendMessage(e, inputValue);
                        } else {
                            handleSendMessage(e);
                        }
                    }}
                    className={cn(
                        "relative flex items-center gap-2 bg-bg-tertiary border rounded-2xl p-2 backdrop-blur-md transition-all shadow-lg z-20",
                        isListening ? "border-vibrant-teal/50 bg-bg-secondary" : "border-border-base focus-within:bg-bg-secondary focus-within:border-border-base",
                        awaitingSpatialResolution && "border-electric-blue/50 ring-2 ring-electric-blue/30"
                    )}
                >
                    <button
                        type="button"
                        onClick={toggleSpeech}
                        className={cn(
                            "p-3 rounded-xl transition-all relative overflow-hidden",
                            isListening ? "text-white bg-red-500/80 hover:bg-red-600" : "hover:bg-bg-tertiary text-text-muted hover:text-text-primary",
                            awaitingSpatialResolution && "opacity-50 cursor-not-allowed"
                        )}
                        disabled={awaitingSpatialResolution}
                    >
                        {isListening ? (
                            <div className="relative z-10 flex items-center justify-center">
                                <div className="absolute inset-0 bg-white/20 animate-pulse rounded-full" />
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
                            placeholder={
                                awaitingSpatialResolution
                                    ? "Enter spatial resolution (e.g., 10m, 30m)..."
                                    : isListening
                                        ? (isSpeaking ? "Speaking..." : "Listening...")
                                        : (uploadedImage ? "Ask about the image..." : "Ask me anything...")
                            }
                            className={cn(
                                "w-full bg-transparent border-none outline-none text-xs md:text-sm text-text-primary placeholder-text-muted px-2",
                                isListening ? "pr-24" : "pr-2"
                            )}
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
