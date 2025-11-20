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

export default function Home() {
  const dispatch = useAppDispatch();
  const { currentSessionId, sessions, sessionImages } = useAppSelector((state) => state.chat);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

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
      } else {
        setIsSidebarOpen(true);
      }
    };

    // Set initial state
    handleResize();

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="h-screen bg-deep-space-blue text-white flex flex-col overflow-hidden">
      <Header toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />

      <div className="flex flex-1 pt-16 overflow-hidden relative">
        <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

        <main className="flex-1 flex flex-col lg:flex-row min-w-0 overflow-hidden relative">
          {/* Left Pane: Image Area */}
          <div className="flex-1 flex flex-col border-b lg:border-b-0 lg:border-r border-white/10 relative bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-900/20 via-deep-space-blue to-deep-space-blue min-h-[50vh] lg:min-h-0">
            <div className="flex-1 p-4 lg:p-6 overflow-hidden relative">
              {uploadedImage ? (
                <ImageViewer key={currentSessionId} />
              ) : (
                <ImageUploader />
              )}
            </div>
          </div>

          {/* Right Pane: Chat Area */}
          <div className="w-full lg:w-[400px] xl:w-[450px] flex-shrink-0 bg-deep-space-blue/50 backdrop-blur-sm border-l border-white/5 h-[50vh] lg:h-auto flex flex-col">
            <ChatWindow key={currentSessionId} />
          </div>
        </main>
      </div>
    </div>
  );
}
