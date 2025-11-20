import React from 'react';
import { Menu, Settings, User, HelpCircle, PlusCircle, Trash2 } from 'lucide-react';
import { useAppDispatch } from '@/lib/hooks';
import { createSession, clearChat } from '@/lib/features/chat/chatSlice';

interface HeaderProps {
    toggleSidebar: () => void;
}

const Header: React.FC<HeaderProps> = ({ toggleSidebar }) => {
    const dispatch = useAppDispatch();

    const handleNewChat = () => {
        dispatch(createSession());
    };

    const handleClearChat = () => {
        if (confirm('Are you sure you want to clear this chat? This action cannot be undone.')) {
            dispatch(clearChat());
        }
    };

    return (
        <header className="h-16 bg-deep-space-blue/90 backdrop-blur-md border-b border-white/10 fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 lg:px-6">
            <div className="flex items-center gap-4">
                <button
                    onClick={toggleSidebar}
                    className="lg:hidden p-2 hover:bg-white/10 rounded-lg transition-colors"
                >
                    <Menu className="w-6 h-6 text-white" />
                </button>

                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
                        <span className="text-deep-space-blue font-bold text-xs">ISRO</span>
                    </div>
                    <h1 className="text-xl font-bold font-heading tracking-tight text-white">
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
                    onClick={handleClearChat}
                    className="hidden md:flex items-center gap-2 bg-red-500/80 hover:bg-red-600 text-white px-4 py-2 rounded-full font-medium transition-all"
                >
                    <Trash2 className="w-4 h-4" />
                    <span>Clear Chat</span>
                </button>

                <div className="flex items-center gap-1 border-l border-white/10 pl-2 lg:pl-4">
                    <button className="p-2 hover:bg-white/10 rounded-lg transition-colors text-gray-300 hover:text-white" title="Settings">
                        <Settings className="w-5 h-5" />
                    </button>
                    <button className="p-2 hover:bg-white/10 rounded-lg transition-colors text-gray-300 hover:text-white" title="Help">
                        <HelpCircle className="w-5 h-5" />
                    </button>
                    <button className="p-2 hover:bg-white/10 rounded-lg transition-colors text-gray-300 hover:text-white" title="Profile">
                        <User className="w-5 h-5" />
                    </button>
                </div>
            </div>
        </header>
    );
};

export default Header;
