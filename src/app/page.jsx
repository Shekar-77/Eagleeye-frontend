import React from 'react';
import Header from '@/components/home/Header';
import HeroSection from '@/components/home/HeroSection';
import TestimonialSection from '@/components/home/TestimonialSection';
import MaximizeSection from '@/components/home/MaximizeSection';
import FAQSection from '@/components/home/FAQSection';
import Link from 'next/link';

const HomePage = () => {
    return (
        <div className="min-h-screen bg-[#010314] overflow-y-auto no-scrollbar relative">
            {/* Fixed video background */}
            <div className="fixed inset-0 w-full h-full" style={{ zIndex: 0 }}>
                <video
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="w-full h-full object-cover"
                >
                    <source src="/final.mp4" type="video/mp4" />
                </video>
            </div>
            <Header />
            <main className="container mx-auto px-4 pb-20 relative z-10">
                <HeroSection />

                {/* Landing Screen Preview */}
                <section className="my-20 flex justify-center">
                    <Link href="/chat" className="block max-w-5xl w-full">
                        <div className="relative group cursor-pointer overflow-hidden rounded-3xl border-2 border-[#22c55e]/30 hover:border-[#22c55e]/60 transition-all duration-300 shadow-[0_0_100px_rgba(34,197,94,0.3)] hover:shadow-[0_0_150px_rgba(34,197,94,0.5)]">
                            <img
                                src="/landing_screen.png"
                                alt="EAGLEYE Chat Interface"
                                className="w-full h-auto transition-transform duration-500 group-hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#010314]/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-12">
                                <div className="bg-[#22c55e] hover:bg-[#10b981] text-white px-8 py-4 rounded-full font-bold text-lg shadow-[0_0_40px_rgba(34,197,94,0.8)] flex items-center gap-3">
                                    <span>🎯 Try EAGLEYE Chat</span>
                                    <span className="text-2xl">→</span>
                                </div>
                            </div>
                        </div>
                    </Link>
                </section>

                <TestimonialSection />

                <FAQSection />
            </main>
        </div>
    );
};

export default HomePage;