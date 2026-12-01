
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { apiClient } from '@/lib/api/client';
import { ApiError, logError } from '@/lib/api/errors';

/**
 * User type - should match backend
 */
export interface User {
  id: number;
  username: string;
  email: string;
  full_name: string;
  bio?: string;
  avatar_url: string;
  country?: string;
  city?: string;
  is_private?: boolean;
  memories_count: number;
  followers_count: number;
  following_count: number;
  total_likes_received: number;
  role: string;
  status: string;
  created_at: string;
}

interface RegisterData {
  username: string;
  email: string;
  password: string;
  full_name: string;
}

interface AuthResponse {
  success: boolean;
  data: {
    user: User;
    token: string;
  };
  message?: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  setUser: (user: User) => void;
  clearError: () => void;
  checkAuth: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      checkAuth: () => {
        const { token, user } = get();
        set({ isAuthenticated: !!(token && user) });
      },

      login: async (email, password) => {
        set({ isLoading: true, error: null });

        try {
          const response = await apiClient.post<AuthResponse>(
            '/auth/login',
            { email, password }
          );

          if (!response.success || !response.data?.user || !response.data?.token) {
            throw new Error(response.message || 'Réponse de connexion invalide');
          }

          set({
            user: response.data.user,
            token: response.data.token,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });
        } catch (error) {
          const errorMessage =
            error instanceof ApiError
              ? error.message
              : error instanceof Error
                ? error.message
                : 'Erreur lors de la connexion';

          set({
            isLoading: false,
            error: errorMessage,
            isAuthenticated: false,
          });

          logError(error, 'login');
          throw error;
        }
      },

      register: async (data) => {
        set({ isLoading: true, error: null });

        try {
          const response = await apiClient.post<AuthResponse>(
            '/auth/register',
            data
          );

          if (!response.success || !response.data?.user || !response.data?.token) {
            throw new Error(response.message || 'Réponse d’inscription invalide');
          }

          set({
            user: response.data.user,
            token: response.data.token,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });
        } catch (error) {
          const errorMessage =
            error instanceof ApiError
              ? error.message
              : error instanceof Error
                ? error.message
                : 'Erreur lors de l’inscription';

          set({
            isLoading: false,
            error: errorMessage,
            isAuthenticated: false,
          });

          logError(error, 'register');
          throw error;
        }
      },

      logout: () => {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          error: null,
        });
      },

      setUser: (user) => {
        set({ user });
        get().checkAuth();
      },

      clearError: () => {
        set({ error: null });
      },
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
