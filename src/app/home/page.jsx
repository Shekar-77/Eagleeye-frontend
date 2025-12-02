import React from 'react';
import Header from '@/components/home/Header';
import HeroSection from '@/components/home/HeroSection';
import Dashboard from '@/components/home/Dashboard';
import TestimonialSection from '@/components/home/TestimonialSection';
import MaximizeSection from '@/components/home/MaximizeSection';
import FAQSection from '@/components/home/FAQSection';

const HomePage = () => {
    return (
        <div className="min-h-screen bg-[#010314] overflow-y-auto relative">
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
                <Dashboard />
                <TestimonialSection />

                <FAQSection />
            </main>
        </div>
    );
};

export default HomePage;