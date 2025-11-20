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
                "relative w-full h-full min-h-[300px] rounded-2xl border-2 border-dashed transition-all duration-300 flex flex-col items-center justify-center p-8 text-center group",
                isDragging
                    ? "border-vibrant-teal bg-vibrant-teal/5 scale-[0.99]"
                    : "border-border-base hover:border-border-base/80 hover:bg-bg-tertiary"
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

            <div className="bg-bg-secondary p-4 rounded-full mb-4 group-hover:scale-110 transition-transform duration-300 border border-border-base">
                <Upload className={cn(
                    "w-8 h-8 transition-colors",
                    isDragging ? "text-vibrant-teal" : "text-text-secondary group-hover:text-text-primary"
                )} />
            </div>

            <h3 className="text-base md:text-lg font-semibold text-text-primary mb-2">
                Upload Geospatial Image
            </h3>
            <p className="text-xs md:text-sm text-text-secondary max-w-xs mx-auto">
                Drag & drop your satellite imagery here, or click to browse files.
            </p>

            <div className="mt-6 flex items-center gap-2 text-[10px] md:text-xs text-text-muted">
                <ImageIcon className="w-3 h-3" />
                <span>Supports JPG, PNG, TIFF</span>
            </div>
        </div>
    );
};

export default ImageUploader;
