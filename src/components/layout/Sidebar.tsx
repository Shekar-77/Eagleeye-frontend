import React, { useState } from 'react';
import { MessageSquare, Clock, Trash2 } from 'lucide-react';
import { useAppSelector, useAppDispatch } from '@/lib/hooks';
import { switchSession, deleteSession } from '@/lib/features/chat/chatSlice';
import { cn } from '@/lib/utils';
import ConfirmationModal from '../ui/ConfirmationModal';

interface SidebarProps {
    isOpen: boolean;
    onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
    const { sessions, currentSessionId } = useAppSelector((state) => state.chat);
    const dispatch = useAppDispatch();
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [sessionToDelete, setSessionToDelete] = useState<string | null>(null);

    const handleSessionClick = (sessionId: string) => {
        dispatch(switchSession(sessionId));
        if (window.innerWidth < 1024) onClose();
    };

    const initiateDelete = (e: React.MouseEvent, sessionId: string) => {
        e.stopPropagation();
        setSessionToDelete(sessionId);
        setDeleteModalOpen(true);
    };

    const confirmDelete = () => {
        if (sessionToDelete) {
            dispatch(deleteSession(sessionToDelete));
            setSessionToDelete(null);
        }
    };

    return (
        <>
            <ConfirmationModal
                isOpen={deleteModalOpen}
                onClose={() => setDeleteModalOpen(false)}
                onConfirm={confirmDelete}
                title="Delete Chat Session"
                message="Are you sure you want to delete this chat? This action cannot be undone and all messages and images will be lost."
                confirmText="Delete Chat"
                variant="danger"
            />

            {/* Mobile Overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
                    onClick={onClose}
                />
            )}

            {/* Sidebar Container */}
            <aside className={cn(
                "fixed lg:static inset-y-0 left-0 z-40 w-64 bg-bg-secondary border-r border-border-base transform transition-transform duration-300 ease-in-out flex flex-col",
                isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0 lg:w-0 lg:border-none lg:overflow-hidden"
            )}>
                <div className="p-4 border-b border-border-base h-16 flex items-center">
                    <div className="flex items-center gap-2 text-text-secondary text-xs font-medium uppercase tracking-wider">
                        <Clock className="w-3 h-3" />
                        <span>Recent Sessions</span>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-2 space-y-1 no-scrollbar">
                    {sessions.slice().reverse().map((session) => (
                        <button
                            key={session.id}
                            onClick={() => handleSessionClick(session.id)}
                            className={cn(
                                "w-full text-left p-3 rounded-lg transition-all group relative pr-10",
                                currentSessionId === session.id
                                    ? "bg-vibrant-teal/10 text-vibrant-teal border border-vibrant-teal/20"
                                    : "hover:bg-bg-tertiary text-text-secondary hover:text-text-primary"
                            )}
                        >
                            <div className="flex items-start gap-3">
                                <MessageSquare className={cn(
                                    "w-4 h-4 mt-1 flex-shrink-0",
                                    currentSessionId === session.id ? "text-vibrant-teal" : "text-text-muted group-hover:text-text-primary"
                                )} />
                                <div className="flex-1 min-w-0">
                                    <h3 className={cn(
                                        "font-medium text-sm truncate",
                                        currentSessionId === session.id ? "text-vibrant-teal" : "text-text-primary"
                                    )}>
                                        {session.title}
                                    </h3>
                                    <p className="text-xs text-text-muted truncate mt-0.5">
                                        {session.preview}
                                    </p>
                                </div>
                            </div>

                            <div
                                onClick={(e) => initiateDelete(e, session.id)}
                                className={cn(
                                    "absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-md opacity-0 group-hover:opacity-100 transition-opacity",
                                    currentSessionId === session.id
                                        ? "hover:bg-vibrant-teal/20 text-vibrant-teal"
                                        : "hover:bg-red-500/10 hover:text-red-500 text-text-muted"
                                )}
                                title="Delete Chat"
                            >
                                <Trash2 className="w-4 h-4" />
                            </div>
                        </button>
                    ))}

                    {sessions.length === 0 && (
                        <div className="text-center py-8 text-text-muted text-sm">
                            No recent history
                        </div>
                    )}
                </div>

                <div className="p-4 border-t border-border-base text-xs text-text-muted text-center">
                    &copy; 2024 GeoNLI Image Chat
                </div>
            </aside>
        </>
    );
};

export default Sidebar;
