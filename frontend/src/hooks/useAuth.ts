'use client';

import { useAuthStore } from '@/store/authStore';
import { useRouter } from 'next/navigation';
import { useCallback } from 'react';

export function useAuth() {
  const { user, isAuthenticated, isLoading, login, register, logout } =
    useAuthStore();

  const router = useRouter();

  const requireAuth = useCallback((redirectTo = '/login') => {
    if (!isLoading && !isAuthenticated) {
      router.replace(redirectTo);
    }

    return { isAuthenticated, isLoading, user };
  }, [isLoading, isAuthenticated, router, user]);

  const requireGuest = useCallback((redirectTo?: string) => {
    if (!isLoading && isAuthenticated) {
      const destination =
        user?.role === 'admin' ? '/admin' : (redirectTo || '/feed');

      router.replace(destination);
    }

    return { isAuthenticated, isLoading, user };
  }, [isLoading, isAuthenticated, router, user]);

  return {
    user,
    isAuthenticated,
    isLoading,
    login,
    register,
    logout,
    requireAuth,
    requireGuest,
  };
}
