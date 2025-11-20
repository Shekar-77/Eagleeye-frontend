"use client";

import React, { useState, useEffect } from 'react';
import Header from '@/components/layout/Header';
import Sidebar from '@/components/layout/Sidebar';
import ImageUploader from '@/components/chat/ImageUploader';
import ImageViewer from '@/components/chat/ImageViewer';
import ChatWindow from '@/components/chat/ChatWindow';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import { createSession } from '@/lib/features/chat/chatSlice';
import { cn } from '@/lib/utils';
import { ChevronLeft } from 'lucide-react';

import RightSidebar from '@/components/layout/RightSidebar';

export default function Home() {
  const dispatch = useAppDispatch();
  const { currentSessionId, sessions, sessionImages } = useAppSelector((state) => state.chat);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isRightSidebarOpen, setIsRightSidebarOpen] = useState(false);

  // Get the current session's image
  const uploadedImage = currentSessionId ? sessionImages[currentSessionId]?.url || null : null;

  // Initialize a session on load if none exists
  useEffect(() => {
    if (!currentSessionId) {
      dispatch(createSession());
    }
  }, [currentSessionId, dispatch]);

  // Handle responsive sidebar default
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024) {
        setIsSidebarOpen(false);
        setIsRightSidebarOpen(false);
      }
    };

    // Set initial state
    handleResize();

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="flex flex-col h-screen bg-bg-primary overflow-hidden">
      <Header
        toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        toggleRightSidebar={() => setIsRightSidebarOpen(!isRightSidebarOpen)}
      />

      {/* Floating Action Button for Mobile Right Sidebar */}
      <button
        onClick={() => setIsRightSidebarOpen(true)}
        className={cn(
          "fixed right-0 top-1/2 -translate-y-1/2 z-50 lg:hidden bg-vibrant-teal/20 hover:bg-vibrant-teal/30 text-vibrant-teal border-l border-y border-vibrant-teal/30 p-2 rounded-l-lg backdrop-blur-sm transition-all shadow-lg",
          isRightSidebarOpen ? "translate-x-full" : "translate-x-0"
        )}
        title="Open Image Panel"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>

      <div className="flex flex-1 pt-16 overflow-hidden relative">
        <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
        <RightSidebar isOpen={isRightSidebarOpen} onClose={() => setIsRightSidebarOpen(false)} />

        <main className="flex-1 flex flex-col lg:flex-row min-w-0 overflow-hidden relative">
          {/* Left Pane: Image Area - Hidden on mobile, visible on desktop */}
          <div className="hidden lg:flex flex-1 flex-col border-r border-border-base relative bg-bg-secondary">
            <div className="flex-1 p-6 overflow-hidden relative flex items-center justify-center">
              {uploadedImage ? (
                <ImageViewer key={currentSessionId} />
              ) : (
                <ImageUploader />
              )}
            </div>
          </div>

          {/* Right Pane: Chat Area - Full width/height on mobile */}
          <div className="w-full lg:w-[400px] xl:w-[450px] flex-shrink-0 bg-bg-primary h-full flex flex-col">
            <ChatWindow key={currentSessionId} />
          </div>
        </main>
      </div>
    </div>
  );
}
