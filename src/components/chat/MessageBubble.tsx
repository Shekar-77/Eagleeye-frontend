import React, { useEffect, useState } from 'react';
import { Message } from '@/types';
import { cn } from '@/lib/utils';
import { User, Volume2, Square } from 'lucide-react';
import Image from 'next/image';
import ImagePointPlotter from './ImagePointPlotter';
import QuadBoxPlotter from './QuadBoxPlotter';

interface MessageBubbleProps {
    message: Message;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
    const isAi = message.role === 'ai';
    const [isSpeaking, setIsSpeaking] = useState(false);

    // Cleanup speech synthesis on unmount
    useEffect(() => {
        return () => {
            if (isSpeaking) {
                window.speechSynthesis.cancel();
            }
        };
    }, [isSpeaking]);

    const handleSpeak = () => {
        if (isSpeaking) {
            window.speechSynthesis.cancel();
            setIsSpeaking(false);
            return;
        }

        window.speechSynthesis.cancel(); // stop any other speech
        const speakText = (message.content || '').replace(/\s*\|+$/g, '');
        if (!speakText) return;

        const utterance = new SpeechSynthesisUtterance(speakText);

        const voices = window.speechSynthesis.getVoices();
        const preferredVoice = voices.find(v =>
            v.name.includes('Male') ||
            v.name.includes('David') ||
            v.name.includes('Google US English')
        );
        if (preferredVoice) utterance.voice = preferredVoice;

        utterance.pitch = 1.9;
        utterance.rate = 1.1;

        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);

        window.speechSynthesis.speak(utterance);
        setIsSpeaking(true);
    };

    // Use the content from Redux (or parent) directly.
    // MessageBubble no longer runs its own animation — ChatWindow controls `message.content`
    const rawContent = message.content || '';
    const contentToShow = rawContent.replace(/\s*\|+$/g, '');

    if (message.isLoading) {
        return (
            <div className="flex gap-4 max-w-[85%] animate-in fade-in duration-300">
                <div className="w-12 h-12 rounded-full bg-vibrant-teal/10 flex items-center justify-center shrink-0 border-2 border-vibrant-teal/30 shadow-[0_0_20px_rgba(0,229,255,0.4)] animate-bounce">
                    <Image
                        src="/eagleye.png"
                        alt="EAGLEYE"
                        width={44}
                        height={44}
                        className="rounded-full animate-pulse drop-shadow-[0_0_10px_rgba(0,229,255,0.6)]"
                    />
                </div>
                {message.content ? (
                    <div className="relative p-4 text-sm md:text-base leading-relaxed shadow-xl backdrop-blur-md rounded-2xl rounded-tl-none bg-gradient-to-br from-bg-secondary to-bg-tertiary border-2 border-vibrant-teal/30 text-vibrant-teal shadow-[0_0_20px_rgba(0,229,255,0.1)] animate-pulse">
                        {message.content}
                    </div>
                ) : (
                    <div className="space-y-2 w-full py-2">
                        <div className="h-4 bg-gradient-to-r from-vibrant-teal/10 via-vibrant-teal/20 to-vibrant-teal/10 rounded-full animate-pulse shadow-[0_0_5px_rgba(0,229,255,0.1)]" style={{ backgroundSize: '200% 100%', animation: 'pulse 2s ease-in-out infinite, shimmer 2s linear infinite' }} />
                        <div className="h-4 bg-gradient-to-r from-vibrant-teal/10 via-vibrant-teal/20 to-vibrant-teal/10 rounded-full animate-pulse shadow-[0_0_5px_rgba(0,229,255,0.1)] w-3/4" style={{ animationDelay: '0.3s', backgroundSize: '200% 100%', animation: 'pulse 2s ease-in-out 0.3s infinite, shimmer 2s linear 0.3s infinite' }} />
                        <div className="h-4 bg-gradient-to-r from-vibrant-teal/10 via-vibrant-teal/20 to-vibrant-teal/10 rounded-full animate-pulse shadow-[0_0_5px_rgba(0,229,255,0.1)] w-1/2" style={{ animationDelay: '0.6s', backgroundSize: '200% 100%', animation: 'pulse 2s ease-in-out 0.6s infinite, shimmer 2s linear 0.6s infinite' }} />
                    </div>
                )}
            </div>
        );
    }

    return (
        <div className={cn(
            "flex gap-4 max-w-[85%] animate-in fade-in slide-in-from-bottom-4 duration-500 group",
            isAi ? "self-start" : "self-end flex-row-reverse"
        )}>
            <div className={cn(
                "rounded-full flex items-center justify-center shrink-0 shadow-lg transition-all duration-300 group-hover:scale-110 group-hover:rotate-12",
                isAi
                    ? "w-12 h-12 bg-gradient-to-br from-vibrant-teal/20 to-vibrant-teal/5 border-2 border-vibrant-teal/40 shadow-[0_0_20px_rgba(0,229,255,0.3)] hover:shadow-[0_0_30px_rgba(0,229,255,0.5)]"
                    : "w-9 h-9 bg-gradient-to-br from-electric-blue to-blue-600 text-white shadow-[0_0_15px_rgba(41,121,255,0.4)] hover:shadow-[0_0_25px_rgba(41,121,255,0.6)]"
            )}>
                {isAi ? (
                    <Image
                        src="/eagleye.png"
                        alt="EAGLEYE"
                        width={44}
                        height={44}
                        className="rounded-full group-hover:animate-spin drop-shadow-[0_0_10px_rgba(0,229,255,0.6)]"
                        style={{ animationDuration: '2s' }}
                    />
                ) : (
                    <User className="w-5 h-5" />
                )}
            </div>

            <div className={cn(
                "relative p-4 text-sm md:text-base leading-relaxed shadow-xl backdrop-blur-md transition-all duration-300 hover:scale-[1.02] hover:-translate-y-1",
                isAi
                    ? "rounded-2xl rounded-tl-none bg-gradient-to-br from-bg-secondary to-bg-tertiary border-2 border-vibrant-teal/30 text-text-primary shadow-[0_0_20px_rgba(0,229,255,0.1)] hover:shadow-[0_0_30px_rgba(0,229,255,0.2)] hover:border-vibrant-teal/50"
                    : "rounded-2xl rounded-tr-none bg-gradient-to-br from-electric-blue via-blue-500 to-blue-600 text-white border border-white/20 hover:border-white/40 shadow-[0_0_15px_rgba(41,121,255,0.3)] hover:shadow-[0_0_25px_rgba(41,121,255,0.5)]"
            )}>
                <div className="whitespace-pre-wrap">
                    {contentToShow || <span className="italic opacity-50">Empty message</span>}

                    {/* Caret: show only while the centralized animation flag is true */}
                    {message.isAnimating && (
                        <span className="inline-block w-0.5 h-4 ml-1 bg-vibrant-teal animate-pulse align-middle" aria-hidden="true" />
                    )}
                </div>

                {/* Render image visualization when intent is 2 */}
                {isAi && message.intent === 2 && message.imageUrl && (
                    <div className="mt-4 w-full max-w-2xl h-96 border-2 border-vibrant-teal/30 rounded-lg overflow-hidden">
                        {message.boxes && message.boxes.length > 0 ? (
                            <QuadBoxPlotter
                                imageUrl={message.imageUrl}
                                boxes={message.boxes}
                                strokeColor="red"
                                lineWidth={3}
                            />
                        ) : message.coordinates && message.coordinates.length > 0 ? (
                            <ImagePointPlotter
                                imageUrl={message.imageUrl}
                                data={message.coordinates}
                                pointColor="red"
                                pointRadius={6}
                                lineColor="yellow"
                                lineWidth={2}
                            />
                        ) : null}
                    </div>
                )}

                <div className="flex items-center justify-between mt-2">
                    <div className={cn(
                        "text-[10px] md:text-xs font-mono tracking-wide",
                        isAi ? "text-text-muted" : "text-white/70"
                    )}>
                        {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>

                    {isAi && message.content && (
                        <button
                            onClick={handleSpeak}
                            className="p-1 hover:bg-vibrant-teal/10 rounded-full transition-colors text-vibrant-teal/70 hover:text-vibrant-teal"
                            title={isSpeaking ? "Stop speaking" : "Read aloud"}
                        >
                            {isSpeaking ? <Square className="w-3 h-3 fill-current" /> : <Volume2 className="w-4 h-4" />}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default MessageBubble;
