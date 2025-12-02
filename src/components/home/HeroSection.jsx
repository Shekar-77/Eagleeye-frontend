'use client';

import React from 'react';
import Link from 'next/link';

export default function HeroSection() {
    return (
        <div className="relative flex flex-col gap-10 items-center py-32 min-h-screen -mx-4 px-4 z-10">

            <div className="flex flex-col gap-8 items-center relative z-10">
                <div className="flex gap-4 items-center animate-[fadeIn_0.6s_ease-out]">
                    <div className="h-10 w-10 relative animate-[spin_3s_ease-in-out_infinite]">
                        <svg viewBox="0 0 27 26" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M13.5 2l3.5 8 8 3.5-8 3.5-3.5 8-3.5-8-8-3.5 8-3.5z" fill="url(#star-gradient)" stroke="url(#star-gradient)" strokeWidth="1" />
                            <defs>
                                <linearGradient id="star-gradient" x1="13.5" y1="2" x2="13.5" y2="24">
                                    <stop offset="0%" stopColor="#22c55e" />
                                    <stop offset="100%" stopColor="#10b981" />
                                </linearGradient>
                            </defs>
                        </svg>
                    </div>
                    <h3 className="bg-linear-to-r from-[#22c55e] to-[#10b981] bg-clip-text text-transparent font-bold text-xl tracking-[6px] uppercase">
                        Welcome to ISRO GeoNLI
                    </h3>
                </div>

                <h1 className="font-black text-[120px] leading-[1.1] text-center max-w-[1100px] flex">
                    {'EAGLEYE'.split('').map((char, index) => (
                        <span
                            key={index}
                            className="bg-linear-to-b from-white via-white to-white/40 bg-clip-text text-transparent inline-block"
                            style={{
                                animation: `fadeInChar 0.5s ease-out ${index * 0.1}s both`,
                                textShadow: '0 0 80px rgba(34, 197, 94, 0.5)'
                            }}
                        >
                            {char}
                        </span>
                    ))}
                </h1>

                <p className="text-[#ffffff] text-xl leading-relaxed text-center max-w-[750px] animate-[fadeIn_1s_ease-out_0.4s_both]">
                    Your AI-powered geospatial intelligence companion for satellite imagery analysis
                </p>

                <div className="relative flex items-center justify-center mt-4 animate-[fadeIn_1s_ease-out_0.6s_both] group">
                    <img
                        src="/satellite.svg"
                        alt="Satellite"
                        className="absolute -right-28 top-1/2 -translate-y-1/2 w-20 h-20 opacity-0 group-hover:opacity-100 transition-all duration-500 animate-[float_3s_ease-in-out_infinite]"
                    />
                    <Link href="/chat" className="relative bg-[#22c55e] hover:bg-[#10b981] border-[#22c55e] border-2 flex gap-2.5 items-center justify-center px-9 py-4 rounded-full cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-[0_0_40px_rgba(34,197,94,0.6)] overflow-hidden">
                        <div className="absolute inset-0 bg-linear-to-r from-[#22c55e] to-[#10b981] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                        <span className="relative font-bold text-base text-white whitespace-nowrap tracking-wider uppercase">
                            Chat with <span className="font-black tracking-widest">EAGLEYE</span>
                        </span>
                    </Link>
                </div>
            </div>
        </div>
    );
}
