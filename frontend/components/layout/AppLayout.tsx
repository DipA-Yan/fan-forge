'use client';

import React, { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { usePathname } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Sidebar from '@/components/layout/Sidebar';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const [isExpanded, setIsExpanded] = useState(false);
  const pathname = usePathname();

  const isGuestPage = ['/login', '/signup', '/'].includes(pathname);
  const showNavbar = !['/login', '/signup'].includes(pathname);
  const showSidebar = isAuthenticated && !isLoading && !isGuestPage;

  return (
    <>
      {showNavbar && <Navbar isSidebarExpanded={isExpanded} isAuthenticated={isAuthenticated} isAuthLoading={isLoading} />}
      {showSidebar && <Sidebar isExpanded={isExpanded} setIsExpanded={setIsExpanded} />}
      <main className={`min-h-screen transition-all duration-300 ${showNavbar ? 'pt-16' : ''} ${showSidebar ? (isExpanded ? 'md:pl-64' : 'md:pl-20') : ''}`}>
        {children}
      </main>
    </>
  );
}
