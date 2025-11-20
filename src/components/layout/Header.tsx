import React, { useState } from 'react';
import { Menu, Settings, User, HelpCircle, PlusCircle, Trash2 } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import { createSession, clearChat } from '@/lib/features/chat/chatSlice';
import { cn } from '@/lib/utils';
import SettingsModal from './SettingsModal';
import ConfirmationModal from '../ui/ConfirmationModal';

interface HeaderProps {
    toggleSidebar: () => void;
}

const Header: React.FC<HeaderProps> = ({ toggleSidebar }) => {
    const dispatch = useAppDispatch();
    const { currentSessionId, messages } = useAppSelector((state) => state.chat);
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [isClearModalOpen, setIsClearModalOpen] = useState(false);
    const settingsRef = React.useRef<HTMLDivElement>(null);

    const hasContent = currentSessionId && (messages[currentSessionId]?.length > 0);

    React.useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (settingsRef.current && !settingsRef.current.contains(event.target as Node)) {
                setIsSettingsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const handleNewChat = () => {
        dispatch(createSession());
    };

    const handleClearChat = () => {
        dispatch(clearChat());
    };

    return (
        <>
            <ConfirmationModal
                isOpen={isClearModalOpen}
                onClose={() => setIsClearModalOpen(false)}
                onConfirm={handleClearChat}
                title="Clear Current Chat"
                message="Are you sure you want to clear all messages and images in this chat? This action cannot be undone."
                confirmText="Clear Chat"
                variant="danger"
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
                        <h1 className="text-xl font-bold font-heading tracking-tight text-text-primary">
                            GeoNLI <span className="text-vibrant-teal font-light">Image Chat</span>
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
                        <div className="relative" ref={settingsRef}>
                            <button
                                onClick={() => setIsSettingsOpen(!isSettingsOpen)}
                                className={cn(
                                    "p-2 rounded-lg transition-colors",
                                    isSettingsOpen ? "bg-bg-tertiary text-text-primary" : "hover:bg-bg-tertiary text-text-secondary hover:text-text-primary"
                                )}
                                title="Settings"
                            >
                                <Settings className="w-5 h-5" />
                            </button>
                            <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
                        </div>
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
