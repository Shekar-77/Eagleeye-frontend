import React, { useState, useEffect } from 'react';
import { useAppSelector, useAppDispatch } from '@/lib/hooks';
import { clearImage } from '@/lib/features/chat/chatSlice';
import { useGenerateCaptionMutation } from '@/lib/features/api/apiSlice';
import { X, Maximize2, MapPin, Sparkles } from 'lucide-react';

const ImageViewer: React.FC = () => {
    const dispatch = useAppDispatch();
    const { currentSessionId, sessionImages, isUploading } = useAppSelector((state) => state.chat);
    const [isMaximized, setIsMaximized] = useState(false);
    const [displayedCaption, setDisplayedCaption] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [fullCaption, setFullCaption] = useState('');
    const [isGeneratingCaption, setIsGeneratingCaption] = useState(false);
    const [visibleWords, setVisibleWords] = useState<number>(0);
    const [generateCaption] = useGenerateCaptionMutation();

    const imageData = currentSessionId ? sessionImages[currentSessionId] : null;
    const uploadedImage = imageData?.url || null;
    const imageMetadata = imageData?.metadata || null;

    // Generate caption with revealing animation
    useEffect(() => {
        const fetchCaption = async () => {
            if (uploadedImage && imageMetadata && currentSessionId) {
                setIsGeneratingCaption(true);
                setDisplayedCaption('');
                setFullCaption('');
                setVisibleWords(0);

                try {
                    const formData = new FormData();

                    // If the uploaded image is a data URL (base64), convert to Blob/File
                    if (typeof uploadedImage === 'string' && uploadedImage.startsWith('data:')) {
                        const res = await fetch(uploadedImage);
                        const blob = await res.blob();
                        const file = new File([blob], imageMetadata.name || 'image.jpg', { type: blob.type || imageMetadata.type || 'image/jpeg' });
                        formData.append('image', file);
                    } else {
                        // For remote URLs, send the image URL field instead
                        formData.append('image_url', String(uploadedImage));
                    }

                    // Trigger the caption generation API
                    const result = await generateCaption(formData).unwrap();
                    const caption = result?.caption || '';

                    setFullCaption(caption);
                    setDisplayedCaption(caption);
                    setIsGeneratingCaption(false);
                    setIsTyping(true);

                    // Word-by-word revealing animation
                    const words = caption.split(' ');
                    let wordIndex = 0;

                    const revealInterval = setInterval(() => {
                        if (wordIndex < words.length) {
                            setVisibleWords(wordIndex + 1);
                            wordIndex++;
                        } else {
                            clearInterval(revealInterval);
                            setTimeout(() => {
                                setIsTyping(false);
                            }, 5000);
                        }
                    }, 80); // 80ms per word for smooth reveal

                    // ensure interval cleared if component unmounts
                    return () => clearInterval(revealInterval);
                } catch (err) {
                    console.error('Caption generation failed', err);
                    setIsGeneratingCaption(false);
                    setIsTyping(false);
                }
            }
        };

        fetchCaption();
    }, [uploadedImage, imageMetadata, currentSessionId]);

    if (isUploading) {
        return (
            <div className="w-full h-full min-h-[400px] rounded-2xl bg-gradient-to-br from-black/20 to-vibrant-teal/5 flex flex-col items-center justify-center border-2 border-vibrant-teal/30 animate-pulse">
                <div className="relative w-20 h-20 mb-6">
                    <div className="absolute inset-0 border-4 border-vibrant-teal/20 rounded-full animate-ping"></div>
                    <div className="absolute inset-0 border-4 border-vibrant-teal/30 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-vibrant-teal rounded-full border-t-transparent animate-spin"></div>
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-8 h-8 bg-vibrant-teal rounded-full animate-bounce shadow-[0_0_20px_rgba(0,229,255,0.6)]"></div>
                    </div>
                </div>
                <p className="text-vibrant-teal font-bold text-lg animate-pulse">🛰️ Processing Satellite Data...</p>
                <p className="text-vibrant-teal/70 text-sm mt-2 animate-bounce-subtle">Analyzing geospatial features</p>
            </div>
        );
    }

    if (!uploadedImage) return null;

    return (
        <>
            {/* Maximized View Overlay */}
            {isMaximized && (
                <div
                    className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200"
                    onClick={() => setIsMaximized(false)}
                >
                    <button
                        onClick={() => setIsMaximized(false)}
                        className="absolute top-4 right-4 p-2 text-white/70 hover:text-white hover:bg-white/10 rounded-full transition-colors"
                    >
                        <X className="w-8 h-8" />
                    </button>
                    <img
                        src={uploadedImage}
                        alt="Maximized View"
                        className="max-w-full max-h-full object-contain rounded-lg shadow-2xl animate-in zoom-in-95 duration-200"
                        onClick={(e) => e.stopPropagation()}
                    />
                </div>
            )}

            {/* Container for Image and Caption */}
            <div className="flex flex-col items-center gap-4 w-full max-w-3xl mx-auto">
                {/* Image View */}
                <div className="relative rounded-2xl overflow-hidden group bg-black/40 border-2 border-vibrant-teal/20 hover:border-vibrant-teal/50 transition-all duration-300 hover:shadow-[0_0_40px_rgba(0,229,255,0.3)] animate-in zoom-in-95 fade-in duration-500">
                    <img
                        src={uploadedImage}
                        alt="Uploaded Geospatial Data"
                        className="block max-w-full max-h-[60vh] w-auto h-auto object-contain group-hover:scale-105 transition-transform duration-500"
                    />

                    <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <button
                            onClick={() => setIsMaximized(true)}
                            className="p-2 bg-black/50 hover:bg-black/70 text-white rounded-lg backdrop-blur-sm transition-colors"
                            title="Maximize"
                        >
                            <Maximize2 className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => dispatch(clearImage())}
                            className="p-2 bg-red-500/80 hover:bg-red-600 text-white rounded-lg backdrop-blur-sm transition-colors"
                            title="Remove Image"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>

                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent p-6 pt-12 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                        <div className="flex items-start justify-between">
                            <div>
                                <h3 className="text-sm md:text-base text-white font-medium truncate max-w-[200px]">{imageMetadata?.name}</h3>
                                <p className="text-[10px] md:text-xs text-gray-300 mt-1">
                                    {(imageMetadata?.size || 0) / 1024 / 1024 < 1
                                        ? `${((imageMetadata?.size || 0) / 1024).toFixed(2)} KB`
                                        : `${((imageMetadata?.size || 0) / 1024 / 1024).toFixed(2)} MB`}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Caption Display with Revealing Animation */}
                {(isGeneratingCaption || displayedCaption) && (
                    <div className="w-full animate-in fade-in slide-in-from-bottom-4 duration-700">
                        <div className="relative bg-gradient-to-br from-bg-secondary to-bg-tertiary border-2 border-vibrant-teal/30 rounded-xl p-4 shadow-[0_0_30px_rgba(0,229,255,0.15)] backdrop-blur-sm">
                            {/* Header with icon */}
                            <div className="flex items-center gap-2 mb-3 pb-2 border-b border-vibrant-teal/20">
                                <Sparkles className="w-4 h-4 text-vibrant-teal animate-pulse" />
                                <h4 className="text-sm font-semibold text-vibrant-teal">Caption</h4>
                                {(isGeneratingCaption || isTyping) && (
                                    <div className="ml-auto flex gap-1">
                                        <div className="w-1.5 h-1.5 bg-vibrant-teal rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                        <div className="w-1.5 h-1.5 bg-vibrant-teal rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                        <div className="w-1.5 h-1.5 bg-vibrant-teal rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                                    </div>
                                )}
                            </div>

                            {/* Loading state */}
                            {isGeneratingCaption && !displayedCaption && (
                                <p className="text-xs md:text-sm text-text-muted leading-relaxed italic animate-pulse">
                                    Analyzing satellite imagery...
                                </p>
                            )}

                            {/* Caption text with word-by-word revealing animation */}
                            {displayedCaption && (
                                <div className="relative">
                                    <p className="text-xs md:text-sm text-text-primary leading-relaxed">
                                        {(() => {
                                            const words = displayedCaption.split(' ');
                                            return words.map((word, index) => {
                                                const isVisible = index < visibleWords || !isTyping;
                                                return (
                                                    <span
                                                        key={index}
                                                        className={`inline transition-all duration-300 ${isVisible
                                                            ? 'opacity-100 translate-y-0 blur-0'
                                                            : 'opacity-0 translate-y-2 blur-sm'
                                                            }`}
                                                        style={{
                                                            transitionDelay: isTyping ? `${index * 30}ms` : '0ms'
                                                        }}
                                                    >
                                                        {word}{' '}
                                                    </span>
                                                );
                                            });
                                        })()}
                                    </p>
                                    {/* Gradient overlay effect during reveal */}
                                    {isTyping && (
                                        <div
                                            className="absolute inset-0 pointer-events-none"
                                            style={{
                                                background: 'linear-gradient(90deg, transparent 0%, rgba(0,255,136,0.1) 50%, transparent 100%)',
                                                backgroundSize: '200% 100%',
                                                animation: 'shimmer 1.5s ease-in-out infinite'
                                            }}
                                        />
                                    )}
                                </div>
                            )}

                            {/* Animated progress bar */}
                            {isTyping && displayedCaption && (
                                <div className="mt-3 h-1 bg-bg-tertiary rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-gradient-to-r from-vibrant-teal via-electric-blue to-vibrant-teal rounded-full transition-all duration-100"
                                        style={{
                                            width: `${(visibleWords / displayedCaption.split(' ').length) * 100}%`,
                                            backgroundSize: '200% 100%',
                                            animation: 'shimmer 1s linear infinite'
                                        }}
                                    />
                                </div>
                            )}
                            {/* Completion badge */}
                            {!isTyping && !isGeneratingCaption && displayedCaption.length > 0 && (
                                <div className="mt-3 flex items-center gap-1.5 text-[10px] text-vibrant-teal/70">
                                    <div className="w-1.5 h-1.5 bg-vibrant-teal rounded-full animate-pulse" />
                                    <span>Analysis complete</span>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </>
    );
};

export default ImageViewer;