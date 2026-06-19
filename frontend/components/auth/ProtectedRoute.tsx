'use client';

import React, { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';

const PROTECTED_ROUTES = ['/feed', '/dashboard', '/upload', '/messages', '/notifications', '/settings', '/creator'];
const GUEST_ONLY_ROUTES = ['/login', '/signup'];
const PUBLIC_ROUTES = ['/', '/explore'];
const CREATOR_ONLY_ROUTES = ['/dashboard', '/upload', '/notifications'];

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading, isAuthenticated } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isLoading || !mounted) return;

    // 1. Guest trying to access protected route (feed, dashboard, etc)
    const isProtected = PROTECTED_ROUTES.some(route => pathname.startsWith(route));
    if (!isAuthenticated && isProtected) {
      router.push('/login');
      return;
    }

    // 2. Authenticated user trying to access login/signup
    const isGuestOnly = GUEST_ONLY_ROUTES.some(route => pathname.startsWith(route));
    if (isAuthenticated && isGuestOnly) {
      router.push('/feed');
      return;
    }

    // 3. Creator-specific protection
    const isCreatorOnly = CREATOR_ONLY_ROUTES.some(route => pathname.startsWith(route));
    if (isAuthenticated && !user?.isCreator && isCreatorOnly) {
      router.push('/feed');
      return;
    }
  }, [isAuthenticated, isLoading, pathname, router, user, mounted]);

  const isGuestOnly = GUEST_ONLY_ROUTES.some(route => pathname.startsWith(route));
  const isProtected = PROTECTED_ROUTES.some(route => pathname.startsWith(route));
  const isPublic = PUBLIC_ROUTES.some(route => pathname.startsWith(route));
  
  // Hide content:
  // - If still mounting/loading session AND NOT a public or guest page
  // - If it's a guest-only page but user IS logged in (redirecting)
  // - If it's a protected page but user IS NOT logged in (redirecting)
  const shouldHideChildren = !mounted || 
    (isLoading && !isPublic && !isGuestOnly) || 
    (isProtected && !isAuthenticated) || 
    (isGuestOnly && isAuthenticated);

  if (shouldHideChildren) {
    return (
      <div className="flex items-center justify-center py-32">
        <div className="relative w-16 h-16">
          <div className="absolute inset-0 rounded-full border-4 border-purple-500/10" />
          <div className="absolute inset-0 rounded-full border-4 border-t-purple-600 border-r-pink-500 animate-spin shadow-[0_0_20px_rgba(168,85,247,0.3)]" />
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
