import React from 'react';
import Header from '@/components/home/Header';
import HeroSection from '@/components/home/HeroSection';
import Dashboard from '@/components/home/Dashboard';
import TestimonialSection from '@/components/home/TestimonialSection';
import MaximizeSection from '@/components/home/MaximizeSection';
import FAQSection from '@/components/home/FAQSection';

const HomePage = () => {
    return (
        <div className="min-h-screen bg-[#010314] overflow-y-auto">
            <Header />
            <main className="container mx-auto px-4 pb-20">
                <HeroSection />
                <Dashboard />
                <TestimonialSection />

                <FAQSection />
            </main>
        </div>
    );
};

export default HomePage;