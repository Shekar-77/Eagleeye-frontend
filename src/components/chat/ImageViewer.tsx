import React, { useState } from 'react';
import { useAppSelector, useAppDispatch } from '@/lib/hooks';
import { clearImage } from '@/lib/features/chat/chatSlice';
import { X, Maximize2, MapPin } from 'lucide-react';

const ImageViewer: React.FC = () => {
    const dispatch = useAppDispatch();
    const { currentSessionId, sessionImages, isUploading } = useAppSelector((state) => state.chat);
    const [isMaximized, setIsMaximized] = useState(false);

    const imageData = currentSessionId ? sessionImages[currentSessionId] : null;
    const uploadedImage = imageData?.url || null;
    const imageMetadata = imageData?.metadata || null;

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

            {/* Normal View */}
            <div className="relative inline-block rounded-2xl overflow-hidden group bg-black/40 border-2 border-vibrant-teal/20 hover:border-vibrant-teal/50 max-w-full max-h-full transition-all duration-300 hover:shadow-[0_0_40px_rgba(0,229,255,0.3)] animate-in zoom-in-95 fade-in duration-500">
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
                        {imageMetadata?.coordinates && (
                            <div className="flex items-center gap-1.5 text-vibrant-teal bg-vibrant-teal/10 px-2 py-1 rounded text-[10px] md:text-xs font-mono">
                                <MapPin className="w-3 h-3" />
                                {imageMetadata.coordinates.lat.toFixed(4)}, {imageMetadata.coordinates.lng.toFixed(4)}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
};

export default ImageViewer;
