import React, { useCallback, useState } from 'react';
import { Upload, Image as ImageIcon, X } from 'lucide-react';
import { useAppDispatch } from '@/lib/hooks';
import { setUploadedImage, setUploading } from '@/lib/features/chat/chatSlice';
import { cn } from '@/lib/utils';

const ImageUploader: React.FC = () => {
    const dispatch = useAppDispatch();
    const [isDragging, setIsDragging] = useState(false);

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    }, []);

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files[0];
        if (file && file.type.startsWith('image/')) {
            processFile(file);
        }
    }, []);

    const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            processFile(file);
        }
    }, []);

    const processFile = (file: File) => {
        dispatch(setUploading(true));

        const reader = new FileReader();
        reader.onloadend = () => {
            const base64String = reader.result as string;
            dispatch(setUploadedImage({
                url: base64String,
                metadata: {
                    name: file.name,
                    size: file.size,
                    type: file.type,
                    // Mock coordinates for now
                    coordinates: { lat: 12.9716, lng: 77.5946 }
                }
            }));
            dispatch(setUploading(false));
        };
        reader.readAsDataURL(file);
    };

    return (
        <div
            className={cn(
                "relative w-full h-full min-h-[300px] rounded-2xl border-2 border-dashed transition-all duration-300 flex flex-col items-center justify-center p-8 text-center group cursor-pointer",
                isDragging
                    ? "border-vibrant-teal bg-gradient-to-br from-vibrant-teal/10 to-vibrant-teal/5 scale-[0.98] shadow-[0_0_40px_rgba(0,229,255,0.3)] animate-pulse"
                    : "border-border-base hover:border-vibrant-teal/50 hover:bg-gradient-to-br hover:from-bg-tertiary hover:to-vibrant-teal/5 hover:scale-[1.01] hover:shadow-[0_0_20px_rgba(0,229,255,0.1)]"
            )}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
        >
            <input
                type="file"
                accept="image/*"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                onChange={handleFileSelect}
            />

            <div className={cn(
                "bg-gradient-to-br from-bg-secondary to-bg-tertiary p-5 rounded-full mb-4 border-2 transition-all duration-300",
                isDragging
                    ? "border-vibrant-teal scale-110 animate-bounce shadow-[0_0_30px_rgba(0,229,255,0.5)]"
                    : "border-border-base group-hover:scale-110 group-hover:rotate-12 group-hover:border-vibrant-teal/50 group-hover:shadow-[0_0_20px_rgba(0,229,255,0.2)]"
            )}>
                <Upload className={cn(
                    "w-8 h-8 transition-all duration-300",
                    isDragging ? "text-vibrant-teal animate-wiggle" : "text-text-secondary group-hover:text-vibrant-teal"
                )} />
            </div>

            <h3 className="text-base md:text-lg font-bold text-text-primary mb-2 group-hover:text-vibrant-teal transition-colors">
                {isDragging ? "🎯 Drop it here!" : "📤 Upload Geospatial Image"}
            </h3>
            <p className="text-xs md:text-sm text-text-secondary max-w-xs mx-auto group-hover:text-text-primary transition-colors">
                {isDragging ? "Release to upload your satellite image" : "Drag & drop your satellite imagery here, or click to browse files 🚀"}
            </p>

            <div className="mt-6 flex items-center gap-2 text-[10px] md:text-xs text-text-muted group-hover:text-vibrant-teal transition-colors">
                <ImageIcon className="w-3 h-3 group-hover:animate-bounce" />
                <span>Supports JPG, PNG, TIFF ✨</span>
            </div>
        </div>
    );
};

export default ImageUploader;
