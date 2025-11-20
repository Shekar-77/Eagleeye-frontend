import React from 'react';
import { X } from 'lucide-react';
import { useAppSelector } from '@/lib/hooks';
import { cn } from '@/lib/utils';
import ImageUploader from '../chat/ImageUploader';
import ImageViewer from '../chat/ImageViewer';

interface RightSidebarProps {
    isOpen: boolean;
    onClose: () => void;
}

const RightSidebar: React.FC<RightSidebarProps> = ({ isOpen, onClose }) => {
    const { currentSessionId, sessionImages } = useAppSelector((state) => state.chat);
    const uploadedImage = currentSessionId ? sessionImages[currentSessionId]?.url || null : null;

    return (
        <>
            {/* Overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[55]"
                    onClick={onClose}
                />
            )}

            {/* Sidebar Container */}
            <aside className={cn(
                "fixed inset-y-0 right-0 z-[60] w-full md:w-96 bg-bg-secondary border-l border-border-base transform transition-transform duration-300 ease-in-out flex flex-col shadow-2xl",
                isOpen ? "translate-x-0" : "translate-x-full"
            )}>
                <div className="p-4 border-b border-border-base flex items-center justify-between h-16">
                    <h2 className="font-heading font-bold text-base md:text-lg text-text-primary">
                        {uploadedImage ? "Image Analysis" : "Upload Image"}
                    </h2>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-bg-tertiary rounded-lg text-text-secondary hover:text-text-primary transition-colors"
                    >
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <div className="flex-1 p-4 overflow-y-auto flex flex-col">
                    <div className="flex-1 flex flex-col items-center justify-center min-h-[300px]">
                        {uploadedImage ? (
                            <ImageViewer />
                        ) : (
                            <ImageUploader />
                        )}
                    </div>
                </div>
            </aside>
        </>
    );
};

export default RightSidebar;
