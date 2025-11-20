import React from 'react';
import { MessageSquare, Clock, ChevronRight } from 'lucide-react';
import { useAppSelector, useAppDispatch } from '@/lib/hooks';
import { switchSession } from '@/lib/features/chat/chatSlice';
import { cn } from '@/lib/utils';

interface SidebarProps {
    isOpen: boolean;
    onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
    const { sessions, currentSessionId } = useAppSelector((state) => state.chat);
    const dispatch = useAppDispatch();

    return (
        <>
            {/* Mobile Overlay */}
            <div
                className={cn(
                    "fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300",
                    isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
                )}
                onClick={onClose}
            />

            {/* Sidebar Container */}
            <aside
                className={cn(
                    "bg-deep-space-blue border-r border-white/10 z-40 overflow-hidden flex flex-col transition-all duration-300 ease-in-out",
                    // Mobile: Fixed positioning
                    "fixed top-16 left-0 bottom-0 w-72",
                    isOpen ? "translate-x-0" : "-translate-x-full",
                    // Desktop: Relative positioning (Flex item), overrides mobile styles
                    "lg:static lg:translate-x-0 lg:h-full",
                    isOpen ? "lg:w-72 lg:border-r" : "lg:w-0 lg:border-r-0"
                )}
            >
                <div className="p-4 w-72 shrink-0 h-full overflow-y-auto no-scrollbar">
                    <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                        <Clock className="w-3 h-3" />
                        Recent Sessions
                    </h2>

                    <div className="space-y-2">
                        {sessions.length === 0 ? (
                            <div className="text-sm text-gray-500 text-center py-8 italic">
                                No chat history yet.
                            </div>
                        ) : (
                            sessions.map((session) => (
                                <button
                                    key={session.id}
                                    onClick={() => {
                                        dispatch(switchSession(session.id));
                                        if (window.innerWidth < 1024) onClose();
                                    }}
                                    className={cn(
                                        "w-full text-left p-3 rounded-xl transition-all group relative overflow-hidden",
                                        currentSessionId === session.id
                                            ? "bg-white/10 border border-white/5"
                                            : "hover:bg-white/5 border border-transparent"
                                    )}
                                >
                                    <div className="flex items-start gap-3 relative z-10">
                                        <MessageSquare className={cn(
                                            "w-4 h-4 mt-1 shrink-0",
                                            currentSessionId === session.id ? "text-vibrant-teal" : "text-gray-400"
                                        )} />
                                        <div className="flex-1 min-w-0">
                                            <h3 className={cn(
                                                "text-sm font-medium truncate",
                                                currentSessionId === session.id ? "text-white" : "text-gray-300 group-hover:text-white"
                                            )}>
                                                {session.title}
                                            </h3>
                                            <p className="text-xs text-gray-500 truncate mt-0.5">
                                                {session.preview}
                                            </p>
                                        </div>
                                        {currentSessionId === session.id && (
                                            <ChevronRight className="w-4 h-4 text-vibrant-teal opacity-0 group-hover:opacity-100 transition-opacity" />
                                        )}
                                    </div>
                                </button>
                            ))
                        )}
                    </div>
                </div>
            </aside>
        </>
    );
};

export default Sidebar;
