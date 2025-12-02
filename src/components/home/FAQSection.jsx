'use client';

import React, { useState } from 'react';

const FAQItem = ({ number, question, isOpen, onToggle }) => {
    return (
        <div className="border border-[#2a2b3a] rounded-2xl p-6 cursor-pointer hover:border-[#4467ff]/50 transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_0_20px_rgba(68,103,255,0.2)]">
            <div className="flex items-center justify-between" onClick={onToggle}>
                <div className="flex items-center gap-10">
                    <span className="bg-linear-to-br from-white to-white/50 bg-clip-text text-transparent font-medium text-xl">
                        {number}
                    </span>
                    <h3 className="bg-linear-to-br from-white to-white/50 bg-clip-text text-transparent font-medium text-xl">
                        {question}
                    </h3>
                </div>
                <div className="w-6 h-6">
                    {isOpen ? (
                        <svg viewBox="0 0 24 24" fill="none">
                            <path d="M6 12h12" stroke="white" strokeWidth="2" strokeLinecap="round" />
                        </svg>
                    ) : (
                        <svg viewBox="0 0 24 24" fill="none">
                            <path d="M12 6v12M6 12h12" stroke="white" strokeWidth="2" strokeLinecap="round" />
                        </svg>
                    )}
                </div>
            </div>
        </div>
    );
};

export default function FAQSection() {
    const [openIndex, setOpenIndex] = useState(null);

    const faqs = [
        { number: '01', question: 'What is ISRO GeoNLI?' },
        { number: '02', question: 'What types of satellite imagery does it support?' },
        { number: '03', question: 'How accurate is the caption generation and VQA?' },
        { number: '04', question: 'Can I integrate GeoNLI with my existing geospatial workflows?' },
        { number: '05', question: 'What is object grounding in satellite imagery?' }
    ];

    return (
        <div id="faq" className="flex flex-col gap-12 items-center py-16 scroll-mt-20">
            <h2 className="bg-linear-to-r from-white to-white/50 bg-clip-text text-transparent font-bold text-4xl animate-[fadeIn_0.6s_ease-out]">
                FAQ's
            </h2>

            <div className="w-full max-w-[1200px] flex flex-col gap-3">
                {faqs.map((faq, index) => (
                    <FAQItem
                        key={index}
                        number={faq.number}
                        question={faq.question}
                        isOpen={openIndex === index}
                        onToggle={() => setOpenIndex(openIndex === index ? null : index)}
                    />
                ))}
            </div>
        </div>
    );
}
