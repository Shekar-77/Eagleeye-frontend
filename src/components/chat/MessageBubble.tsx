import React from 'react';
import { Message } from '@/types';
import { cn } from '@/lib/utils';
import { Bot, User } from 'lucide-react';

interface MessageBubbleProps {
    message: Message;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
    const isAi = message.role === 'ai';

    if (message.isLoading) {
        return (
            <div className="flex gap-4 max-w-[85%] animate-in fade-in duration-300">
                <div className="w-8 h-8 rounded-full bg-vibrant-teal/10 flex items-center justify-center shrink-0 border border-vibrant-teal/30 shadow-[0_0_10px_rgba(0,229,255,0.1)]">
                    <Bot className="w-5 h-5 text-vibrant-teal animate-pulse" />
                </div>
                <div className="space-y-2 w-full py-2">
                    <div className="h-4 bg-vibrant-teal/10 rounded w-3/4 animate-pulse shadow-[0_0_5px_rgba(0,229,255,0.05)]"></div>
                    <div className="h-4 bg-vibrant-teal/10 rounded w-1/2 animate-pulse shadow-[0_0_5px_rgba(0,229,255,0.05)]" style={{ animationDelay: '0.2s' }}></div>
                </div>
            </div>
        );
    }

    return (
        <div className={cn(
            "flex gap-4 max-w-[85%] animate-in fade-in slide-in-from-bottom-2 duration-300 group",
            isAi ? "self-start" : "self-end flex-row-reverse"
        )}>
            <div className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-lg transition-transform duration-300 group-hover:scale-110",
                isAi
                    ? "bg-bg-secondary border border-vibrant-teal/30 text-accent-text shadow-[0_0_10px_rgba(0,229,255,0.15)]"
                    : "bg-electric-blue text-white shadow-[0_0_10px_rgba(41,121,255,0.3)]"
            )}>
                {isAi ? <Bot className="w-5 h-5" /> : <User className="w-5 h-5" />}
            </div>

            <div className={cn(
                "relative p-4 text-sm md:text-base leading-relaxed shadow-xl backdrop-blur-md transition-all duration-300 hover:scale-[1.01]",
                isAi
                    ? "rounded-2xl rounded-tl-none bg-bg-secondary border border-vibrant-teal/20 text-text-primary shadow-[0_0_15px_rgba(0,229,255,0.05)]"
                    : "rounded-2xl rounded-tr-none bg-gradient-to-br from-electric-blue to-blue-600 text-white border border-white/10"
            )}>
                {message.content || <span className="italic opacity-50">Empty message</span>}

                <div className={cn(
                    "text-[10px] md:text-xs mt-2 font-mono tracking-wide",
                    isAi ? "text-text-muted" : "text-white/70"
                )}>
                    {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
            </div>
        </div>
    );
};

export default MessageBubble;
