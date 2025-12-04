"use client";

import React, { useEffect, useRef } from "react";

interface ImagePointPlotterProps {
    imageUrl: string;
    data: number[][][]; // list of list of tuples [[x, y], [x, y], ...]
    pointColor?: string;
    pointRadius?: number;
    lineColor?: string;
    lineWidth?: number;
}

const ImagePointPlotter: React.FC<ImagePointPlotterProps> = ({
    imageUrl,
    data,
    pointColor = "blue",
    pointRadius = 5,
    lineColor = "red",
    lineWidth = 3,
}) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const img = new Image();
        img.crossOrigin = "anonymous"; // Handle CORS if needed
        img.src = imageUrl;

        img.onload = () => {
            canvas.width = img.width;
            canvas.height = img.height;

            // Draw image
            ctx.drawImage(img, 0, 0);

            ctx.lineWidth = lineWidth;
            ctx.strokeStyle = lineColor;

            // Draw each tuple point
            data.forEach((group) => {
                group.forEach(([x, y]) => {
                    ctx.beginPath();
                    ctx.arc(x, y, pointRadius, 0, Math.PI * 2);
                    ctx.fillStyle = pointColor;
                    ctx.fill();
                });
            });
        };

        img.onerror = () => {
            console.error("Failed to load image:", imageUrl);
        };
    }, [imageUrl, data, pointColor, pointRadius, lineColor, lineWidth]);

    return (
        <div className="w-full h-full flex items-center justify-center bg-bg-secondary rounded-lg overflow-hidden">
            <canvas
                ref={canvasRef}
                className="max-w-full max-h-full object-contain border border-border-base"
            />
        </div>
    );
};

export default ImagePointPlotter;
