"use client";

import React, { useEffect, useRef } from "react";

interface QuadBoxPlotterProps {
    imageUrl: string;
    boxes: number[][]; // Array of boxes, each box is [x1,y1,x2,y2,x3,y3,x4,y4]
    strokeColor?: string;
    lineWidth?: number;
}

const QuadBoxPlotter: React.FC<QuadBoxPlotterProps> = ({
    imageUrl,
    boxes,
    strokeColor = "red",
    lineWidth = 3,
}) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        if (!imageUrl || !boxes) return;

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

            // Draw the base image
            ctx.drawImage(img, 0, 0);

            ctx.lineWidth = lineWidth;
            ctx.strokeStyle = strokeColor;

            // boxes = [ [x1,y1,x2,y2,x3,y3,x4,y4], ... ]
            boxes.forEach((box) => {
                // Extract points
                const [x1, y1, x2, y2, x3, y3, x4, y4] = box;


                ctx.beginPath();
                ctx.moveTo(x1 * img.width, y1 * img.height);
                ctx.lineTo(x2 * img.width, y2 * img.height);
                ctx.lineTo(x3 * img.width, y3 * img.height);
                ctx.lineTo(x4 * img.width, y4 * img.height);

                ctx.closePath(); // back to x1,y1
                ctx.stroke();
            });
        };

        img.onerror = () => {
            console.error("Failed to load image:", imageUrl);
        };
    }, [imageUrl, boxes, strokeColor, lineWidth]);

    return (
        <div className="w-full h-full flex items-center justify-center bg-bg-secondary rounded-lg overflow-hidden">
            <canvas
                ref={canvasRef}
                className="max-w-full max-h-full object-contain border border-border-base"
            />
        </div>
    );
};

export default QuadBoxPlotter;
