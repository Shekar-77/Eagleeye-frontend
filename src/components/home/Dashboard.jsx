'use client';

import React from 'react';

export default function Dashboard() {
    return (
        <div className="relative w-full max-w-[1200px] h-[750px] mx-auto my-16 animate-[scaleIn_0.8s_ease-out]">
            {/* Outer glow */}
            <div className="absolute inset-0 bg-linear-to-b from-transparent via-[#6f3cf6]/10 to-[#6f3cf6]/20 blur-[132px] rounded-[42px]" />

            {/* Border glow */}
            <div className="absolute inset-0 bg-[#010314] border border-[#664dff] rounded-[42px] shadow-[0_0_20px_rgba(102,77,255,0.3)] animate-[glow_3s_ease-in-out_infinite]" />

            {/* Main dashboard */}
            <div className="absolute inset-0 bg-[#0a1223] rounded-[40px] overflow-hidden">
                {/* Sidebar */}
                <div className="absolute left-0 top-0 bottom-0 w-48 p-6 flex flex-col justify-between">
                    {/* Logo */}
                    <div className="flex gap-2 items-center mb-6">
                        <div className="w-6 h-6 bg-linear-to-br from-[#664dff] to-[#4467ff] rounded-lg" />
                        <span className="text-white font-semibold text-base">GeoSat</span>
                    </div>

                    {/* Menu Items */}
                    <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-2 px-3 py-2 bg-[#664dff] rounded-lg">
                            <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center">
                                <div className="w-4 h-4 bg-white/80 rounded" />
                            </div>
                            <span className="text-white font-semibold">Dashboard</span>
                        </div>

                        {['Caption', 'VQA', 'Grounding', 'Analytics', 'History', 'Library', 'Settings'].map((item) => (
                            <div key={item} className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-[#10182c] transition-all duration-300 cursor-pointer hover:scale-105 hover:translate-x-1">
                                <div className="w-8 h-8 bg-[#10182c] border border-[#182542] rounded-lg flex items-center justify-center">
                                    <div className="w-4 h-4 bg-[#566179] rounded" />
                                </div>
                                <span className="text-[#566179]">{item}</span>
                            </div>
                        ))}
                    </div>

                    {/* Upgrade Pro */}
                    <div className="bg-linear-to-b from-[#10182c] to-transparent p-4 rounded-2xl text-center">
                        <h3 className="bg-linear-to-r from-white to-white/50 bg-clip-text text-transparent font-bold text-base mb-1">
                            Upgrade Pro
                        </h3>
                        <p className="text-[#77798f] text-xs mb-3">
                            Embrace Proven Plan for Optimal Results.
                        </p>
                        <button className="w-full bg-[#664dff] text-white font-semibold py-2 text-sm rounded-full shadow-[0_6px_20px_rgba(102,77,255,0.25)] transition-all duration-300 hover:scale-105 hover:shadow-[0_8px_30px_rgba(102,77,255,0.4)]">
                            Discover Pro
                        </button>
                    </div>
                </div>

                {/* Main Content */}
                <div className="absolute left-48 right-0 top-0 bottom-0 p-6">
                    {/* Header */}
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-white text-2xl font-bold">Dashboard</h2>

                        <div className="flex items-center gap-4">
                            <div className="bg-[#10182c] border border-[#182542] rounded-full px-6 py-3 flex items-center gap-3">
                                <svg className="w-5 h-5 text-[#566179]" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                                </svg>
                                <span className="text-[#566179] text-sm">Search..</span>
                            </div>

                            <div className="w-12 h-12 bg-[#10182c] rounded-full flex items-center justify-center">
                                <div className="w-6 h-6 bg-[#566179] rounded" />
                            </div>
                            <div className="w-12 h-12 bg-[#10182c] rounded-full flex items-center justify-center">
                                <div className="w-6 h-6 bg-[#566179] rounded" />
                            </div>
                            <div className="w-12 h-12 rounded-full bg-linear-to-br from-[#4467ff] to-[#664dff]" />
                        </div>
                    </div>

                    {/* Balance Card */}
                    <div className="relative bg-linear-to-br from-[#9378fc] to-[#664dff] rounded-2xl p-6 mb-6 shadow-[0_12px_32px_rgba(102,77,255,0.25)]">
                        <div>
                            <p className="text-white/80 text-xs mb-1">Current Balance</p>
                            <div className="flex items-center gap-3">
                                <h1 className="text-white text-3xl font-bold">$78,564.34</h1>
                                <span className="bg-white/10 backdrop-blur text-[#39f535] text-sm font-semibold px-3 py-1 rounded-full">
                                    +23%
                                </span>
                            </div>
                        </div>

                        <div className="absolute right-6 top-1/2 -translate-y-1/2 w-32 h-32 bg-linear-to-br from-yellow-400 to-yellow-600 rounded-full opacity-50" />

                        <div className="flex gap-6 mt-6">
                            {[
                                { name: 'Binance', value: '$4,550', icon: '🟡' },
                                { name: 'Ethereum', value: '$4,550', icon: '💎' },
                                { name: 'Litecoin', value: '$4,550', icon: '⚡' }
                            ].map((coin, i) => (
                                <div key={i} className="flex flex-col gap-2">
                                    <div className="flex items-center gap-2">
                                        <span className="text-xl">{coin.icon}</span>
                                        <span className="text-white/60 text-xs">{coin.name}</span>
                                    </div>
                                    <span className="text-white text-base font-semibold">{coin.value}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Chart Section */}
                    <div className="grid grid-cols-3 gap-4">
                        <div className="col-span-2 bg-[#0e1527] border-t-2 border-[#182542] rounded-2xl p-4">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-white text-lg font-semibold">Overview</h3>
                                <div className="flex items-center gap-3">
                                    <button className="bg-[#10182c] border border-[#182542] p-3 rounded-xl">
                                        <div className="w-5 h-5 bg-[#566179] rounded" />
                                    </button>
                                    <div className="bg-[#10182c] border border-[#182542] rounded-xl px-4 py-2 flex items-center gap-2">
                                        <span className="text-white text-sm font-medium">USD</span>
                                        <div className="w-5 h-5 bg-[#566179] rounded-full" />
                                    </div>
                                </div>
                            </div>

                            <div className="h-48 flex items-end justify-around gap-2">
                                {[40, 60, 35, 80, 50, 70, 45].map((height, i) => (
                                    <div key={i} className="flex-1 bg-linear-to-t from-[#4467ff] to-[#664dff] rounded-t" style={{ height: `${height}%` }} />
                                ))}
                            </div>

                            <div className="flex justify-between mt-4 text-[#8b8fa8] text-xs">
                                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
                                    <span key={day}>{day}</span>
                                ))}
                            </div>
                        </div>

                        <div className="bg-[#0e1527] border-t-2 border-[#182542] rounded-2xl p-4">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-white text-base font-semibold">Your Wallet</h3>
                            </div>

                            <div className="space-y-2 mb-4">
                                <div className="flex gap-2 items-center">
                                    <span className="text-xl">₿</span>
                                    <button className="flex-1 bg-[#664dff] text-white text-sm font-semibold py-2 rounded-full">
                                        Exchange
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="bg-[#0a1223] p-3 rounded-xl">
                                    <p className="text-[#566179] text-xs mb-0.5">Bitcoin Price</p>
                                    <p className="text-white text-sm font-semibold">BITCOIN</p>
                                </div>
                                <div className="bg-[#0a1223] p-3 rounded-xl">
                                    <p className="text-[#566179] text-xs mb-0.5">Amount</p>
                                    <p className="text-white text-sm font-semibold">$23,54,200</p>
                                </div>
                                <div className="bg-[#0a1223] p-3 rounded-xl">
                                    <p className="text-[#566179] text-xs mb-0.5">Amount</p>
                                    <p className="text-white text-sm font-semibold">$3.43456</p>
                                </div>
                            </div>

                            <button className="w-full mt-4 bg-[#664dff] text-white text-sm font-semibold py-3 rounded-full shadow-[0_6px_20px_rgba(102,77,255,0.25)]">
                                Connect Wallet
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
