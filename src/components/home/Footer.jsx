'use client';

import React from 'react';

export default function Footer() {
    return (
        <div className="flex flex-col gap-20 items-center py-20">
            <div className="flex items-end justify-between w-full max-w-[1520px] px-8">
                <div className="flex flex-col gap-4 max-w-[380px]">
                    <div className="h-10 w-16 relative">
                        <svg viewBox="0 0 66 41" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <circle cx="33" cy="20.5" r="18" fill="#4467ff" opacity="0.2" />
                            <circle cx="33" cy="20.5" r="12" fill="#664dff" />
                            <path d="M30 15l6 5.5-6 5.5" stroke="white" strokeWidth="2" fill="none" />
                        </svg>
                    </div>
                    <p className="bg-linear-to-r from-white to-white/50 bg-clip-text text-transparent font-medium text-3xl leading-tight">
                        We growing up your business with personal AI manager.
                    </p>
                    <p className="text-white text-base">Wonderchat, 2023.</p>
                </div>

                <div className="flex gap-24 items-start">
                    <div className="flex flex-col gap-4">
                        <p className="text-white/80 text-sm font-medium">Platform</p>
                        <div className="flex flex-col gap-4 text-[#77798f] text-lg">
                            <p>Plans & Pricing</p>
                            <p>Personal AI Manager</p>
                            <p>AI Business Writer</p>
                        </div>
                    </div>

                    <div className="flex flex-col gap-4">
                        <p className="text-white/80 text-sm font-medium">Company</p>
                        <div className="flex flex-col gap-4 text-[#77798f] text-lg">
                            <p>Blog</p>
                            <p>Careers</p>
                            <p>News</p>
                        </div>
                    </div>

                    <div className="flex flex-col gap-4">
                        <p className="text-white/80 text-sm font-medium">Resources</p>
                        <div className="flex flex-col gap-4 text-[#77798f] text-lg">
                            <p>Documentation</p>
                            <p>Papers</p>
                            <p>Press Conferences</p>
                        </div>
                    </div>

                    <div className="flex flex-col gap-4">
                        <p className="text-white/80 text-sm font-medium">Get the app</p>
                        <div className="flex flex-col gap-3">
                            <div className="border border-white/32 rounded-full px-4 py-2 flex items-center gap-2">
                                <span className="text-lg">🪟</span>
                                <p className="text-[#77798f] text-lg">Windows</p>
                            </div>
                            <div className="border border-white/32 rounded-full px-4 py-2 flex items-center gap-2">
                                <span className="text-lg">🍎</span>
                                <p className="text-[#77798f] text-lg">macOS</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-[#010314] w-full flex items-center justify-between px-52 py-6">
                <p className="text-[#77798f] text-sm">© 2023 Wonderchat. All rights reserved.</p>
                <div className="flex gap-8 text-[#77798f] text-sm">
                    <p>Terms of Service</p>
                    <p>Privacy Policy</p>
                    <p>Cookies</p>
                </div>
            </div>
        </div>
    );
}
