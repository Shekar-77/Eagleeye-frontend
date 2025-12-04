'use client';

import React, { useState } from 'react';

const FAQItem = ({ number, question, answer, isOpen, onToggle }) => {
    return (
        <div className="bg-black/60 backdrop-blur-md border-2 border-[#22c55e]/30 rounded-2xl p-6 cursor-pointer hover:border-[#22c55e] hover:bg-black/80 transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(34,197,94,0.4)]">
            <div className="flex items-center justify-between" onClick={onToggle}>
                <div className="flex items-center gap-10">
                    <span className="text-[#22c55e] font-bold text-2xl">
                        {number}
                    </span>
                    <h3 className="text-white font-semibold text-xl">
                        {question}
                    </h3>
                </div>
                <div className="w-6 h-6">
                    {isOpen ? (
                        <svg viewBox="0 0 24 24" fill="none">
                            <path d="M6 12h12" stroke="#22c55e" strokeWidth="2" strokeLinecap="round" />
                        </svg>
                    ) : (
                        <svg viewBox="0 0 24 24" fill="none">
                            <path d="M12 6v12M6 12h12" stroke="#22c55e" strokeWidth="2" strokeLinecap="round" />
                        </svg>
                    )}
                </div>
            </div>
            {isOpen && answer && (
                <div className="mt-4 pl-14 text-white/80 text-base leading-relaxed animate-[fadeIn_0.3s_ease-out]">
                    {answer}
                </div>
            )}
        </div>
    );
};

export default function FAQSection() {
    const [openIndex, setOpenIndex] = useState(null);

    const faqs = [
        {
            number: '01',
            question: 'What is EAGLEYE?',
            answer: 'EAGLEYE innovatively blends Artificial Intelligence with real world satellite data to be your one stop companion to working with any satellite image of the Earth.'
        },
        {
            number: '02',
            question: 'What is Remote Sensing?',
            answer: 'Remote Sensing is a field that deals with the acquisition of information about objects or phenomena without making physical contact with the object itself. This includes images from the various different monitoring telescopes and satellites we\'ve launched, and in case of EAGLEYE, geo-satellites that are constantly monitoring the Earth.'
        },
        {
            number: '03',
            question: 'What can I use EAGLEYE for?',
            answer: 'EAGLEYE lets you input any satellite image of your choice and can efficiently and reliably describe the exact contents of the image for you, pinpoint the location of any object in the image, and answer any questions you might have about the image. You can also use EAGLEYE to learn more about the field of Remote Sensing and its intersection with Machine Learning using our personally curated Knowledge Base!'
        },
        {
            number: '04',
            question: 'Why should I use EAGLEYE?',
            answer: 'EAGLEYE helps people avail benefits from the hundreds of gigabytes of satellite data about the Earth being produced every moment. You can use it to survey images, understand scenes, acting as a bridge between you and your Earth.'
        }
    ];

    return (
        <div id="faq" className="flex flex-col gap-12 items-center py-16 scroll-mt-20">
            <h3 className="bg-linear-to-r from-white to-white/50 bg-clip-text text-transparent font-bold text-6xl animate-[fadeIn_0.6s_ease-out]">
                Frequently Answered Questions
            </h3>

            <div className="w-full max-w-[1200px] flex flex-col gap-3">
                {faqs.map((faq, index) => (
                    <FAQItem
                        key={index}
                        number={faq.number}
                        question={faq.question}
                        answer={faq.answer}
                        isOpen={openIndex === index}
                        onToggle={() => setOpenIndex(openIndex === index ? null : index)}
                    />
                ))}
            </div>
        </div>
    );
}
