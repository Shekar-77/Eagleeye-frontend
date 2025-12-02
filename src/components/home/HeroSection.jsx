'use client';

import React from 'react';
import Link from 'next/link';

export default function HeroSection() {
    return (
        <div className="flex flex-col gap-10 items-center py-32 px-4">
            {/* Radial gradient background effect */}
            <div
                className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[600px] -z-10 rounded-[50px]"
                style={{
                    background: 'radial-gradient(217.23% 100.08% at 50% 18.33%, rgba(0, 0, 0, 0.00) 21.67%, #6633ee 69.34%, #FFF 100%)'
                }}
            />

            <div className="flex flex-col gap-8 items-center relative z-10">
                <div className="flex gap-3 items-center animate-[fadeIn_0.6s_ease-out]">
                    <div className="h-6 w-6 relative animate-[spin_3s_ease-in-out_infinite]">
                        <svg viewBox="0 0 27 26" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M13.5 2l3.5 8 8 3.5-8 3.5-3.5 8-3.5-8-8-3.5 8-3.5z" fill="url(#star-gradient)" stroke="url(#star-gradient)" strokeWidth="1" />
                            <defs>
                                <linearGradient id="star-gradient" x1="13.5" y1="2" x2="13.5" y2="24">
                                    <stop offset="0%" stopColor="#4467ff" />
                                    <stop offset="100%" stopColor="#664dff" />
                                </linearGradient>
                            </defs>
                        </svg>
                    </div>
                    <p className="bg-linear-to-r from-[#4467ff] to-[#664dff] bg-clip-text text-transparent font-medium text-sm tracking-[4px] uppercase">
                        Welcome to ISRO GeoNLI
                    </p>
                </div>

                <h1 className="bg-linear-to-b from-white via-white to-white/40 bg-clip-text text-transparent font-bold text-[72px] leading-[1.1] text-center max-w-[1100px] animate-[slideUp_0.8s_ease-out_0.2s_both]">
                    AI-Powered Satellite Imagery Analysis
                </h1>

                <p className="text-[#8b92a8] text-xl leading-relaxed text-center max-w-[750px] animate-[fadeIn_1s_ease-out_0.4s_both]">
                    Advanced geospatial intelligence with automated caption generation, visual question answering, and precise object grounding for satellite imagery
                </p>

                <div className="flex items-center justify-center mt-4 animate-[fadeIn_1s_ease-out_0.6s_both]">
                    <Link href="/chat" className="relative bg-[#4467ff] hover:bg-[#5577ff] border-[#4467ff] border-2 flex gap-2.5 items-center justify-center px-9 py-4 rounded-full cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-[0_0_40px_rgba(68,103,255,0.6)] group overflow-hidden">
                        <div className="absolute inset-0 bg-linear-to-r from-[#4467ff] to-[#664dff] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                        <span className="relative font-bold text-base text-white whitespace-nowrap tracking-wider uppercase">
                            Chat with <span className="font-black tracking-widest">EAGLEYE</span>
                        </span>
                    </Link>
                </div>
            </div>
        </div>
    );
}
