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
            <div className="flex gap-4 max-w-[85%]">
                <div className="w-8 h-8 rounded-full bg-vibrant-teal/20 flex items-center justify-center shrink-0">
                    <Bot className="w-5 h-5 text-vibrant-teal" />
                </div>
                <div className="space-y-2 w-full py-2">
                    <div className="h-4 bg-white/10 rounded w-3/4 animate-pulse"></div>
                    <div className="h-4 bg-white/10 rounded w-1/2 animate-pulse"></div>
                </div>
            </div>
        );
    }

    return (
        <div className={cn(
            "flex gap-4 max-w-[85%] animate-in fade-in slide-in-from-bottom-2 duration-300",
            isAi ? "self-start" : "self-end flex-row-reverse"
        )}>
            <div className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                isAi ? "bg-vibrant-teal/20 text-vibrant-teal" : "bg-bg-tertiary text-text-primary"
            )}>
                {isAi ? <Bot className="w-5 h-5" /> : <User className="w-5 h-5" />}
            </div>

            <div className={cn(
                "p-4 rounded-2xl text-sm leading-relaxed shadow-sm",
                isAi
                    ? "bg-bg-secondary border border-border-base text-text-primary rounded-tl-none"
                    : "bg-vibrant-teal text-deep-space-blue font-medium rounded-tr-none"
            )}>
                {message.content}
                <div className={cn(
                    "text-[10px] mt-2 opacity-50",
                    isAi ? "text-text-muted" : "text-deep-space-blue/70"
                )}>
                    {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
            </div>
        </div>
    );
};

export default MessageBubble;
