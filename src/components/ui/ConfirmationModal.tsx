import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, X, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ConfirmationModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    variant?: 'danger' | 'warning';
    isLoading?: boolean;
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    confirmText = 'Confirm',
    cancelText = 'Cancel',
    variant = 'danger',
    isLoading = false
}) => {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        return () => setMounted(false);
    }, []);

    if (!isOpen || !mounted) return null;

    return createPortal(
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
                onClick={isLoading ? undefined : onClose}
            />

            {/* Modal */}
            <div className="relative w-full max-w-md bg-bg-secondary border border-border-base rounded-2xl shadow-2xl p-6 animate-in zoom-in-95 fade-in duration-200">
                <button
                    onClick={onClose}
                    disabled={isLoading}
                    className="absolute right-4 top-4 p-2 text-text-secondary hover:text-text-primary hover:bg-bg-tertiary rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <X className="w-5 h-5" />
                </button>

                <div className="flex flex-col items-center text-center">
                    <div className={cn(
                        "w-12 h-12 rounded-full flex items-center justify-center mb-4",
                        variant === 'danger' ? "bg-red-500/10 text-red-500" : "bg-yellow-500/10 text-yellow-500"
                    )}>
                        <AlertTriangle className="w-6 h-6" />
                    </div>

                    <h3 className="text-lg md:text-xl font-bold text-text-primary mb-2">
                        {title}
                    </h3>

                    <p className="text-sm md:text-base text-text-secondary mb-8 leading-relaxed">
                        {message}
                    </p>

                    <div className="flex items-center gap-3 w-full">
                        <button
                            onClick={onClose}
                            disabled={isLoading}
                            className="flex-1 px-4 py-2.5 rounded-xl font-medium text-sm md:text-base text-text-primary bg-bg-tertiary hover:bg-bg-tertiary/80 transition-colors border border-border-base disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {cancelText}
                        </button>
                        <button
                            onClick={() => {
                                onConfirm();
                                // Don't close immediately if loading, let parent handle it or wait for effect
                            }}
                            disabled={isLoading}
                            className={cn(
                                "flex-1 px-4 py-2.5 rounded-xl font-medium text-sm md:text-base text-white transition-colors shadow-lg flex items-center justify-center gap-2",
                                variant === 'danger'
                                    ? "bg-red-500 hover:bg-red-600 shadow-red-500/20"
                                    : "bg-yellow-500 hover:bg-yellow-600 shadow-yellow-500/20",
                                isLoading && "opacity-80 cursor-wait"
                            )}
                        >
                            {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                            {confirmText}
                        </button>
                    </div>
                </div>
            </div>
        </div>,
        document.body
    );
};

export default ConfirmationModal;
