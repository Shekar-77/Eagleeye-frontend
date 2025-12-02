'use client';

import React, { useState, useEffect } from 'react';

export default function TestimonialSection() {
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
    }, []);
    return (
        <div className="bg-[#010314] border-t-2 border-b-2 border-[#4467ff] rounded-[30px] p-16 flex items-center justify-between max-w-[1200px] mx-auto my-16 animate-[fadeIn_1s_ease-out]">
            <div className="flex flex-col gap-6 max-w-xl animate-[slideInLeft_0.8s_ease-out_0.2s_both]">
                <div className="flex flex-col gap-6">
                    <h2 className="bg-linear-to-r from-white to-white/50 bg-clip-text text-transparent font-bold text-4xl leading-tight">
                        Advanced Geospatial AI Agent
                    </h2>
                    <p className="text-[#77798f] text-lg leading-relaxed">
                        ISRO GeoNLI is a cutting-edge AI agent specifically designed for satellite imagery analysis. It combines state-of-the-art computer vision models to provide three core capabilities:
                    </p>

                    <div className="space-y-3">
                        <div className="flex gap-3 items-start">
                            <div className="w-2 h-2 rounded-full bg-[#4467ff] mt-2" />
                            <div>
                                <p className="text-white font-semibold mb-1">Image Captioning</p>
                                <p className="text-[#77798f] text-sm">Automatically generates detailed natural language descriptions of satellite imagery content</p>
                            </div>
                        </div>

                        <div className="flex gap-3 items-start">
                            <div className="w-2 h-2 rounded-full bg-[#4467ff] mt-2" />
                            <div>
                                <p className="text-white font-semibold mb-1">Visual Question Answering (VQA)</p>
                                <p className="text-[#77798f] text-sm">Answers complex questions about satellite images using natural language understanding</p>
                            </div>
                        </div>

                        <div className="flex gap-3 items-start">
                            <div className="w-2 h-2 rounded-full bg-[#4467ff] mt-2" />
                            <div>
                                <p className="text-white font-semibold mb-1">Object Grounding</p>
                                <p className="text-[#77798f] text-sm">Precisely locates and identifies specific objects, features, and regions within satellite imagery</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* <div className="relative w-[380px] h-80 animate-[float_6s_ease-in-out_infinite]">
                <div className="absolute inset-0 bg-linear-to-br from-[#4467ff] to-[#664dff] rounded-3xl opacity-20 blur-3xl" />
                <div className="relative bg-linear-to-br from-[#6f5cff] to-[#4467ff] rounded-3xl w-full h-full flex items-center justify-center shadow-2xl overflow-hidden">
                    {isClient ? (
                        <video
                            className="w-full h-full object-cover rounded-3xl"
                            autoPlay
                            loop
                            muted
                            playsInline
                            key="mascot-video"
                        >
                            <source src="/entry.mp4" type="video/mp4" />
                        </video>
                    ) : (
                        <div className="w-full h-full bg-[#4467ff]/20 rounded-3xl flex items-center justify-center">
                            <div className="w-32 h-32 border-4 border-[#4467ff] border-t-transparent rounded-full animate-spin" />
                        </div>
                    )}
                </div>
            </div> */}
        </div>
    );
}
