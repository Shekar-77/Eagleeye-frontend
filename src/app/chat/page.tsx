"use client";

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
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

function HomeContent() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { currentSessionId, sessions, sessionImages } = useAppSelector((state) => state.chat);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isRightSidebarOpen, setIsRightSidebarOpen] = useState(false);

  // Get the current session's image
  const uploadedImage = currentSessionId ? sessionImages[currentSessionId]?.url || null : null;

  // Sync URL with currentSessionId
  useEffect(() => {
    if (currentSessionId) {
      const params = new URLSearchParams(searchParams.toString());
      if (params.get('session_id') !== currentSessionId) {
        params.set('session_id', currentSessionId);
        router.replace(`/chat?${params.toString()}`);
      }
    }
  }, [currentSessionId, router, searchParams]);

  // Initialize session from URL or create new
  useEffect(() => {
    const sessionIdParam = searchParams.get('session_id');
    if (sessionIdParam && sessionIdParam !== currentSessionId) {
      // If URL has session ID, try to switch to it (logic handled in Sidebar/ChatWindow via Redux)
      // But we need to make sure it exists in state or wait for fetch
      // For now, let's just rely on SessionInitializer to fetch sessions, 
      // and here we can dispatch switchSession if it exists in the list.
      // Actually, simpler: just set it if we have it.
      // Wait, if we just load the page, sessions might not be loaded yet.
      // Let's leave the initialization logic to SessionInitializer + a check here?
      // Or better: if URL has ID, dispatch switchSession(id).
      // But we need to import switchSession.
    } else if (!currentSessionId && !sessionIdParam) {
      dispatch(createSession());
    }
  }, [dispatch, currentSessionId, searchParams]);

  // Handle responsive sidebar default
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024) {
        setIsSidebarOpen(false);
        setIsRightSidebarOpen(false);
      } else {
        // On desktop, keep sidebar open
        setIsSidebarOpen(true);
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
        isSidebarOpen={isSidebarOpen}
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

        <main className={cn(
          "flex-1 flex flex-col lg:flex-row min-w-0 overflow-hidden relative transition-all duration-300",
          isSidebarOpen ? "lg:ml-64" : "lg:ml-0"
        )}>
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

export default function Home() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center h-screen bg-bg-primary">
        <div className="text-vibrant-teal text-lg font-medium animate-pulse">Loading...</div>
      </div>
    }>
      <HomeContent />
    </Suspense>
  );
}
