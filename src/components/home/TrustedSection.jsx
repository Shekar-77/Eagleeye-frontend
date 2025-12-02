'use client';

import React from 'react';

const FeatureCard = ({ title, description, imageSide = 'left' }) => {
    return (
        <div className="relative bg-[#010314] border border-[#664dff] rounded-3xl p-8 shadow-[0_4px_100px_rgba(102,77,255,0.2)] overflow-hidden">
            <div className="absolute inset-0 bg-linear-to-b from-transparent via-[#6f3cf6]/10 to-[#6f3cf6]/20 blur-3xl" />

            <div className={`relative flex items-center gap-10 ${imageSide === 'right' ? 'flex-row-reverse' : ''}`}>
                <div className="flex-1 border border-[#2a2b3a] rounded-3xl p-8 min-h-[400px] bg-linear-to-b from-black/0 via-[#1a0d3c]/25 to-[#6633ee]">
                    {/* Crypto dashboard mockup */}
                    <div className="bg-[#0e1125] border-t-2 border-[#182542] rounded-2xl p-4 h-full">
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <h4 className="text-white text-xl font-semibold">MarketCap</h4>
                                <div className="flex items-center gap-2 text-[#566179] text-xs">
                                    <span>America ▼</span>
                                    <span>24 Hour ▼</span>
                                </div>
                            </div>

                            <div className="h-px bg-[#182542]" />

                            <div className="space-y-2">
                                {['BTC', 'ETH', 'XRP', 'BTC'].map((coin, i) => (
                                    <div key={i} className="bg-[#07071d] rounded-full px-4 py-3 flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-2.5 h-2.5 rounded-full ${i === 0 ? 'bg-orange-500' : i === 1 ? 'bg-blue-500' : i === 2 ? 'bg-blue-400' : 'bg-orange-500'}`} />
                                            <span className="text-[#566179] text-sm">{coin}</span>
                                        </div>
                                        <span className="text-[#566179] text-sm">$23,455</span>
                                        <div className="w-20 h-6 bg-[#4467ff]/20 rounded" />
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex-1 flex flex-col gap-4">
                    <div className="flex items-center gap-2">
                        <div className="w-6 h-6">
                            <svg viewBox="0 0 27 26" fill="none">
                                <path d="M13.5 2l3.5 8 8 3.5-8 3.5-3.5 8-3.5-8-8-3.5 8-3.5z" fill="url(#feature-star)" stroke="url(#feature-star)" />
                                <defs>
                                    <linearGradient id="feature-star" x1="13.5" y1="2" x2="13.5" y2="24">
                                        <stop offset="0%" stopColor="#4467ff" />
                                        <stop offset="100%" stopColor="#664dff" />
                                    </linearGradient>
                                </defs>
                            </svg>
                        </div>
                        <span className="bg-linear-to-r from-[#4467ff] to-[#664dff] bg-clip-text text-transparent font-medium text-xs tracking-[4px] uppercase">
                            How It Works
                        </span>
                    </div>

                    <h3 className="bg-linear-to-r from-white to-white/50 bg-clip-text text-transparent font-bold text-3xl">
                        {title}
                    </h3>

                    <p className="text-[#77798f] text-lg leading-relaxed">
                        {description}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default function TrustedSection() {
    return (
        <div className="flex flex-col gap-24 py-16">
            {/* Trusted by section */}
            <div className="flex flex-col gap-12 items-center">
                <h2 className="bg-linear-to-r from-white to-white/50 bg-clip-text text-transparent font-bold text-4xl text-center">
                    Trusted by 100+ businesses
                </h2>

                <div className="grid grid-cols-6 gap-6 items-center max-w-5xl">
                    {[...Array(12)].map((_, i) => (
                        <div key={i} className="bg-white/5 rounded-xl p-4 h-20 flex items-center justify-center">
                            <div className="text-white/40 text-sm font-medium">Logo {i + 1}</div>
                        </div>
                    ))}
                </div>
            </div>

            {/* 5 minute setup section */}
            <div className="flex flex-col gap-8 items-center">
                <div className="flex flex-col gap-4 items-center text-center">
                    <h2 className="bg-linear-to-r from-white to-white/50 bg-clip-text text-transparent font-bold text-4xl">
                        5 minute set-up process
                    </h2>
                    <p className="text-[#77798f] text-lg max-w-3xl">
                        Spend 5 minutes to get a ChatGPT powered chatbot that works 24/7 to help you engage and retain more users and boost conversions.
                    </p>
                </div>

                <div className="flex gap-4 items-center">
                    <button className="bg-[#010314] border-[#4467ff] border-[1.5px] px-8 py-4 rounded-full text-white text-base font-medium capitalize">
                        Get started for free
                    </button>
                    <button className="bg-[#010314] border-[#2a2b3a] border-[1.5px] px-8 py-4 rounded-full text-white text-base font-medium capitalize flex items-center gap-2">
                        <div className="rotate-90">▶</div>
                        Watch Video
                    </button>
                </div>
            </div>

            {/* Feature cards */}
            <div className="flex flex-col gap-12 max-w-[1200px] mx-auto w-full">
                <FeatureCard
                    title="Share a link or PDF file"
                    description="By providing the link or PDF file to your knowledge base, you can build an AI chatbot that learns from the text on your website and answers all the questions about your product."
                    imageSide="left"
                />

                <div className="grid grid-cols-2 gap-6">
                    <FeatureCard
                        title="Ready in 5 Minutes"
                        description="Wait for less than 5 minutes to have the Chatbot learn all the information from the webpages of your website. Once done, you can instantly converse with it."
                        imageSide="left"
                    />

                    <FeatureCard
                        title="Customize Your Chatbot"
                        description="Set the role of your chatbot and profile photo of your chatbot to reflect your brand identity. Tailor its response length to what you like best."
                        imageSide="left"
                    />
                </div>
            </div>
        </div>
    );
}
