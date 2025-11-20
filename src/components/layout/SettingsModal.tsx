import React from 'react';
import { X, Moon, Sun } from 'lucide-react';

interface SettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
    const [isLightMode, setIsLightMode] = React.useState(false);

    React.useEffect(() => {
        // Check initial theme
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

    if (!isOpen) return null;

    return (
        <div className="absolute right-0 top-full mt-2 z-50 w-64 bg-bg-secondary/90 backdrop-blur-xl border border-border-base rounded-xl shadow-xl p-4 animate-in fade-in zoom-in-95 duration-200">
            <h2 className="text-sm font-bold text-text-secondary uppercase tracking-wider mb-3">Settings</h2>

            <div className="space-y-2">
                <div className="flex items-center justify-between p-2 rounded-lg hover:bg-bg-tertiary transition-colors">
                    <div className="flex items-center gap-3">
                        <div className={`p-1.5 rounded-md ${isLightMode ? 'bg-yellow-500/20 text-yellow-600' : 'bg-blue-500/20 text-blue-400'}`}>
                            {isLightMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                        </div>
                        <span className="text-sm font-medium text-text-primary">Theme</span>
                    </div>

                    <button
                        onClick={toggleTheme}
                        className={`relative w-10 h-5 rounded-full transition-colors duration-300 ${isLightMode ? 'bg-vibrant-teal' : 'bg-bg-tertiary border border-border-base'}`}
                    >
                        <div className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform duration-300 shadow-sm ${isLightMode ? 'translate-x-5' : 'translate-x-0'}`} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SettingsModal;
