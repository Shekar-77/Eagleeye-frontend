import React, { useState, useEffect } from 'react';
import { Menu, User, HelpCircle, PlusCircle, Trash2, Sun, Moon } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import { createSession, clearChat } from '@/lib/features/chat/chatSlice';
import { useClearChatMutation } from '@/lib/features/api/apiSlice';
import { cn } from '@/lib/utils';
import ConfirmationModal from '../ui/ConfirmationModal';

interface HeaderProps {
    toggleSidebar: () => void;
    toggleRightSidebar: () => void;
}

const Header: React.FC<HeaderProps> = ({ toggleSidebar, toggleRightSidebar }) => {
    const dispatch = useAppDispatch();
    const { currentSessionId, messages } = useAppSelector((state) => state.chat);
    const [isClearModalOpen, setIsClearModalOpen] = useState(false);
    const [isLightMode, setIsLightMode] = useState(false);

    const [clearChatApi, { isLoading: isClearing }] = useClearChatMutation();

    const hasContent = currentSessionId && (messages[currentSessionId]?.length > 0);

    useEffect(() => {
        if (document.documentElement.classList.contains('light-mode')) {
            setIsLightMode(true);
        }
    }, []);

    const toggleTheme = () => {
        if (isLightMode) {
            document.documentElement.classList.remove('light-mode');
            setIsLightMode(false);
        } else {
            document.documentElement.classList.add('light-mode');
            setIsLightMode(true);
        }
    };

    const handleNewChat = () => {
        dispatch(createSession());
    };

    const handleClearChat = async () => {
        if (currentSessionId) {
            try {
                await clearChatApi(currentSessionId).unwrap();
                dispatch(clearChat());
                setIsClearModalOpen(false);
            } catch (error) {
                console.error("Failed to clear chat:", error);
                setIsClearModalOpen(false);
            }
        } else {
            setIsClearModalOpen(false);
        }
    };

    return (
        <>
            <ConfirmationModal
                isOpen={isClearModalOpen}
                onClose={() => !isClearing && setIsClearModalOpen(false)}
                onConfirm={handleClearChat}
                title="Clear Current Chat"
                message="Are you sure you want to clear all messages and images in this chat? This action cannot be undone."
                confirmText="Clear Chat"
                variant="danger"
                isLoading={isClearing}
            />

            <header className="h-16 bg-glass-bg backdrop-blur-md border-b border-border-base fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 lg:px-6">
                <div className="flex items-center gap-4">
                    <button
                        onClick={toggleSidebar}
                        className="lg:hidden p-2 hover:bg-bg-tertiary rounded-lg transition-colors"
                    >
                        <Menu className="w-6 h-6 text-text-primary" />
                    </button>

                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-text-primary rounded-full flex items-center justify-center">
                            <span className="text-bg-primary font-bold text-xs">ISRO</span>
                        </div>
                        <h1 className="text-base md:text-xl font-bold font-heading tracking-tight text-text-primary truncate">
                            GeoNLI <span className="text-vibrant-teal font-light hidden sm:inline">Image Chat</span>
                        </h1>
                    </div>
                </div>

                <div className="flex items-center gap-2 lg:gap-4">
                    <button
                        onClick={handleNewChat}
                        className="hidden md:flex items-center gap-2 bg-vibrant-teal hover:bg-teal-400 text-deep-space-blue px-4 py-2 rounded-full font-medium transition-all shadow-lg shadow-vibrant-teal/20"
                    >
                        <PlusCircle className="w-4 h-4" />
                        <span>New Chat</span>
                    </button>

                    <button
                        onClick={() => setIsClearModalOpen(true)}
                        disabled={!hasContent}
                        className={cn(
                            "hidden md:flex items-center gap-2 px-4 py-2 rounded-full font-medium transition-all",
                            hasContent
                                ? "bg-red-500/80 hover:bg-red-600 text-white"
                                : "bg-bg-tertiary text-text-muted cursor-not-allowed opacity-50"
                        )}
                    >
                        <Trash2 className="w-4 h-4" />
                        <span>Clear Chat</span>
                    </button>

                    <div className="flex items-center gap-1 border-l border-border-base pl-2 lg:pl-4">
                        <button
                            onClick={toggleTheme}
                            className={cn(
                                "p-2 rounded-lg transition-colors flex items-center justify-center",
                                isLightMode
                                    ? "bg-yellow-500/10 text-yellow-600 hover:bg-yellow-500/20"
                                    : "bg-blue-500/10 text-blue-400 hover:bg-blue-500/20"
                            )}
                            title={isLightMode ? "Switch to Dark Mode" : "Switch to Light Mode"}
                        >
                            {isLightMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                        </button>

                        <button className="p-2 hover:bg-bg-tertiary rounded-lg transition-colors text-text-secondary hover:text-text-primary" title="Help">
                            <HelpCircle className="w-5 h-5" />
                        </button>
                        <button className="p-2 hover:bg-bg-tertiary rounded-lg transition-colors text-text-secondary hover:text-text-primary" title="Profile">
                            <User className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </header>
        </>
    );
};

export default Header;
