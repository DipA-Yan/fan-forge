'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { User } from '@/types';

export function useAuth() {
  const queryClient = useQueryClient();
  const router = useRouter();

  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [loginError, setLoginError] = useState<any>(null);
  const [registerError, setRegisterError] = useState<any>(null);

  // Check for token existence synchronously for instant guest detection
  const hasToken = typeof window !== 'undefined' ? !!localStorage.getItem('fanforge_token') : false;

  const { data: user, isLoading: isQueryLoading, error } = useQuery<User>({
    queryKey: ['auth', 'me'],
    queryFn: async () => {
      const { default: api } = await import('@/lib/api');
      const res = await api.get('/auth/me');
      return res.data.user;
    },
    enabled: hasToken, // Only fetch if we have a token
    retry: 1,
    staleTime: 1000 * 60 * 5,
  });

  // True loading state: only loading if we HAVE a token and the query is still running
  const isLoading = hasToken ? isQueryLoading : false;

  const login = async ({ email, password }: { email: string; password: string }) => {
    const { default: api } = await import('@/lib/api');
    try {
      setLoginError(null);
      setIsLoggingIn(true);
      const res = await api.post('/auth/login', { email, password });
      localStorage.setItem('fanforge_token', res.data.token);
      if (res.data.user.isCreator) {
        window.location.href = '/dashboard';
      } else {
        window.location.href = '/feed';
      }
      // Halt execution so finally block doesn't run and spinner stays until page unloads
      await new Promise(() => {});
    } catch (err) {
      setLoginError(err);
      setIsLoggingIn(false);
      throw err;
    }
  };

  const register = async ({ username, email, password, isCreator }: { username: string; email: string; password: string; isCreator?: boolean }) => {
    const { default: api } = await import('@/lib/api');
    try {
      setRegisterError(null);
      setIsRegistering(true);
      const res = await api.post('/auth/register', { username, email, password, isCreator });
      localStorage.setItem('fanforge_token', res.data.token);
      if (res.data.user.isCreator) {
        window.location.href = '/dashboard';
      } else {
        window.location.href = '/feed';
      }
      // Halt execution so finally block doesn't run and spinner stays until page unloads
      await new Promise(() => {});
    } catch (err) {
      setRegisterError(err);
      setIsRegistering(false);
      throw err;
    }
  };

  const logout = () => {
    localStorage.removeItem('fanforge_token');
    // Do not clear queryClient here to prevent instant UI flicker
    window.location.href = '/';
  };

  return {
    user,
    isLoading,
    isAuthenticated: !!user && !error,
    error,
    login,
    loginError,
    isLoggingIn,
    register,
    registerError,
    isRegistering,
    logout,
  };
}

