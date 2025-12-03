import React, { useState } from 'react';
import { MessageSquare, Clock, Trash2, PlusCircle, Trash, X } from 'lucide-react';
import { useAppSelector, useAppDispatch } from '@/lib/hooks';
import { switchSession, deleteSession, createSession, clearChat } from '@/lib/features/chat/chatSlice';
import { useDeleteSessionMutation, useClearChatMutation, useCreateSessionMutation } from '@/lib/features/api/apiSlice';
import { cn } from '@/lib/utils';
import ConfirmationModal from '../ui/ConfirmationModal';

interface SidebarProps {
    isOpen: boolean;
    onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
    const { sessions, currentSessionId, messages } = useAppSelector((state) => state.chat);
    const dispatch = useAppDispatch();
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [clearChatModalOpen, setClearChatModalOpen] = useState(false);
    const [sessionToDelete, setSessionToDelete] = useState<string | null>(null);

    const [createSessionApi, { isLoading: isCreating }] = useCreateSessionMutation();
    const [deleteSessionApi, { isLoading: isDeleting }] = useDeleteSessionMutation();
    const [clearChatApi, { isLoading: isClearing }] = useClearChatMutation();

    const hasContent = currentSessionId && (messages[currentSessionId]?.length > 0);

    const handleSessionClick = (sessionId: string) => {
        dispatch(switchSession(sessionId));
        if (window.innerWidth < 1024) onClose();
    };

    const handleNewChat = async () => {
        try {
            const newSession = await createSessionApi({ title: 'New Chat' }).unwrap();
            // Assuming API returns the created session object with id/session_id
            const sessionId = newSession.session_id || newSession.id;
            // We might need to update the local store with this new session
            // For now, let's just trigger a refetch of sessions or add it locally if we know the structure
            // But createSession reducer in chatSlice generates a random ID. 
            // We should probably update chatSlice to accept an ID for createSession.
            // Or better, just refetch sessions.
            // Let's assume we refetch sessions automatically via tags (if we had them) or just reload.
            // But for immediate feedback, let's dispatch createSession with the ID if we modify the reducer.
            // For now, let's just switch to it if it's in the list (which it won't be yet).
            // Actually, let's just dispatch createSession() and let it generate a temp one? No, that breaks sync.
            // Let's modify chatSlice to accept a session object or ID.
            // For this step, I'll just call the API. I'll fix the reducer next.
            dispatch(createSession(sessionId)); // Passing ID to createSession (need to update reducer)
        } catch (error) {
            console.error("Failed to create session:", error);
        }
        if (window.innerWidth < 1024) onClose();
    };

    const handleClearChat = async () => {
        if (currentSessionId) {
            try {
                await clearChatApi(currentSessionId).unwrap();
                dispatch(clearChat());
                setClearChatModalOpen(false);
                if (window.innerWidth < 1024) onClose();
            } catch (error) {
                console.error("Failed to clear chat:", error);
                // Optionally show error toast
                setClearChatModalOpen(false); // Close on error too? Or keep open to retry?
            }
        } else {
            setClearChatModalOpen(false);
        }
    };

    const initiateDelete = (e: React.MouseEvent, sessionId: string) => {
        e.stopPropagation();
        setSessionToDelete(sessionId);
        setDeleteModalOpen(true);
    };

    const confirmDelete = async () => {
        if (sessionToDelete) {
            try {
                await deleteSessionApi(sessionToDelete).unwrap();
                dispatch(deleteSession(sessionToDelete));
                setSessionToDelete(null);
                setDeleteModalOpen(false);
            } catch (error) {
                console.error("Failed to delete session:", error);
                // Optionally show error toast
                setDeleteModalOpen(false);
            }
        }
    };

    return (
        <>
            <ConfirmationModal
                isOpen={deleteModalOpen}
                onClose={() => !isDeleting && setDeleteModalOpen(false)}
                onConfirm={confirmDelete}
                title="Delete Chat Session"
                message="Are you sure you want to delete this chat? This action cannot be undone and all messages and images will be lost."
                confirmText="Delete Chat"
                variant="danger"
                isLoading={isDeleting}
            />

            <ConfirmationModal
                isOpen={clearChatModalOpen}
                onClose={() => !isClearing && setClearChatModalOpen(false)}
                onConfirm={handleClearChat}
                title="Clear Current Chat"
                message="Are you sure you want to clear all messages and images in this chat? This action cannot be undone."
                confirmText="Clear Chat"
                variant="danger"
                isLoading={isClearing}
            />

            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[55] lg:hidden"
                    onClick={onClose}
                />
            )}

            <aside className={cn(
                "fixed lg:static inset-y-0 left-0 z-[60] w-64 bg-bg-secondary border-r border-border-base transform transition-transform duration-300 ease-in-out flex flex-col",
                // Mobile: slide in/out based on isOpen
                // Desktop: always visible when isOpen is true, hidden when false
                isOpen ? "translate-x-0" : "-translate-x-full lg:-translate-x-full"
            )}>
                <div className="p-4 border-b border-border-base flex flex-col gap-4">
                    {/* Mobile Header with Close Button */}
                    <div className="flex items-center justify-between lg:hidden">
                        <span className="font-heading font-bold text-lg text-text-primary">Menu</span>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-bg-tertiary rounded-lg text-text-secondary hover:text-text-primary transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Mobile Actions */}
                    <div className="flex items-center gap-2 lg:hidden">
                        <button
                            onClick={handleNewChat}
                            className="flex-1 flex items-center justify-center gap-2 bg-vibrant-teal hover:bg-teal-400 text-deep-space-blue py-2 rounded-lg font-medium transition-all text-xs"
                        >
                            <PlusCircle className="w-3.5 h-3.5" />
                            <span>New Chat</span>
                        </button>
                        <button
                            onClick={() => setClearChatModalOpen(true)}
                            disabled={!hasContent}
                            className={cn(
                                "flex-1 flex items-center justify-center gap-2 p-2 rounded-lg transition-all border font-medium text-xs",
                                hasContent
                                    ? "border-red-500/30 text-red-400 hover:bg-red-500/10 hover:border-red-500/50"
                                    : "border-border-base text-text-muted opacity-50 cursor-not-allowed"
                            )}
                            title="Clear Current Chat"
                        >
                            <Trash className="w-3.5 h-3.5" />
                            <span>Clear</span>
                        </button>
                    </div>

                    <div className="flex items-center gap-2 text-text-secondary text-[10px] font-medium uppercase tracking-wider">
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
                                    "absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-md opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity",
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
