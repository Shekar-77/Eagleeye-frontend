'use client';

import React from 'react';
import Link from 'next/link';

const Menu = ({ className, property1 = "Feature" }) => {
    const menuItems = [
        { label: "Chat", href: "/chat", active: property1 === "Chat" },
        { label: "FAQ", href: "#faq", active: property1 === "FAQ" }
    ];

    return (
        <div className={className}>
            {menuItems.map((item, index) => (
                <Link
                    key={index}
                    href={item.href}
                    className={`whitespace-nowrap transition-all duration-300 hover:scale-110 ${item.active
                        ? 'bg-linear-to-r from-[#22c55e] to-[#10b981] bg-clip-text text-transparent font-semibold'
                        : 'text-[#77798f] hover:text-white'
                        }`}
                >
                    {item.label}
                </Link>
            ))}
        </div>
    );
};

export default function Header() {
    return (
        <div className="bg-transparent backdrop-blur-sm flex items-center justify-between px-20 py-7 relative w-full border-b border-[#22c55e]/20 z-20">
            <Link href="/" className="flex gap-6 items-center hover:opacity-80 transition-opacity">
                <div className="h-10 w-16 relative animate-pulse">
                    <svg viewBox="0 0 66 41" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <circle cx="33" cy="20.5" r="18" fill="#22c55e" opacity="0.2" />
                        <circle cx="33" cy="20.5" r="12" fill="#10b981" />
                        <path d="M30 15l6 5.5-6 5.5" stroke="white" strokeWidth="2" fill="none" />
                    </svg>
                </div>
                <p className="font-bold text-2xl text-white tracking-wider uppercase">
                    <span className="font-bold">EAGL</span>
                    <span className="bg-linear-to-r from-[#22c55e] to-[#10b981] bg-clip-text text-transparent font-bold italic">EYE</span>
                </p>
            </Link>

            <Menu
                className="flex gap-12 items-center justify-center px-8 py-4 rounded-full text-lg cursor-pointer"
                property1="Normal"
            />
        </div>
    );
}
