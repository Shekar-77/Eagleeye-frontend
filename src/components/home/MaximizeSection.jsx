'use client';

import React from 'react';

export default function MaximizeSection() {
    return (
        <div className="relative w-full max-w-[1200px] h-[450px] mx-auto my-16">
            <div className="absolute inset-0 border-t-2 border-[#664dff] rounded-[50px] overflow-hidden">
                <div className="absolute inset-0 bg-linear-to-b from-black/0 via-[#1a0d3c]/25 to-[#6633ee] opacity-50" />
            </div>

            <div className="absolute inset-0 flex flex-col gap-6 items-center justify-center px-16">
                <div className="flex flex-col gap-4 items-center text-center">
                    <h2 className="bg-linear-to-r from-white to-white/50 bg-clip-text text-transparent font-bold text-4xl leading-tight max-w-3xl">
                        Maximize satellite data insights with AI automation
                    </h2>
                    <p className="text-[#77798f] text-base max-w-2xl">
                        Leverage state-of-the-art deep learning models for automated image captioning, visual question answering, and object grounding across vast satellite imagery datasets.
                    </p>
                </div>

                <div className="flex gap-4 items-center justify-center">
                    <button className="bg-[#010314] border-[#4467ff] border-[1.5px] px-8 py-4 rounded-full text-white text-base font-medium capitalize transition-all duration-300 hover:scale-105 hover:shadow-[0_0_30px_rgba(68,103,255,0.5)] hover:bg-[#4467ff]/10">
                        Get started for free
                    </button>
                    <button className="bg-[#010314] border-[#2a2b3a] border-[1.5px] px-8 py-4 rounded-full text-white text-base font-medium capitalize flex items-center gap-2 transition-all duration-300 hover:scale-105 hover:border-[#4467ff]">
                        <div className="rotate-90">▶</div>
                        Watch Video
                    </button>
                </div>

                {/* Decorative stars */}
                <div className="absolute right-16 top-6 opacity-20 animate-[spin_20s_linear_infinite]">
                    <svg width="250" height="237" viewBox="0 0 359 341" fill="none">
                        <path d="M179.5 0l50 150 150 50-150 50-50 150-50-150-150-50 150-50z" fill="url(#star-grad)" />
                        <defs>
                            <linearGradient id="star-grad" x1="179.5" y1="0" x2="179.5" y2="341">
                                <stop offset="0%" stopColor="#4467ff" />
                                <stop offset="100%" stopColor="#664dff" />
                            </linearGradient>
                        </defs>
                    </svg>
                </div>
                <div className="absolute left-[-60px] top-6 opacity-20 animate-[spin_20s_linear_infinite_reverse]">
                    <svg width="250" height="237" viewBox="0 0 359 341" fill="none">
                        <path d="M179.5 0l50 150 150 50-150 50-50 150-50-150-150-50 150-50z" fill="url(#star-grad2)" />
                        <defs>
                            <linearGradient id="star-grad2" x1="179.5" y1="0" x2="179.5" y2="341">
                                <stop offset="0%" stopColor="#4467ff" />
                                <stop offset="100%" stopColor="#664dff" />
                            </linearGradient>
                        </defs>
                    </svg>
                </div>
            </div>
        </div>
    );
}
