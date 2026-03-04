/* eslint-disable @typescript-eslint/no-explicit-any */
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, LoginData, RegisterData } from '../types';
import { authService } from '../services/auth/authService';

interface AuthState {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    error: string | null;

    login: (data: LoginData) => Promise<void>;
    register: (data: RegisterData) => Promise<void>;
    updateProfile: (data: { name: string }) => Promise<void>;
    logout: () => void;
    initializeAuth: () => Promise<void>;
    clearError: () => void;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            user: null,
            token: null,
            isAuthenticated: false,
            isLoading: false,
            error: null,

            login: async (data: LoginData) => {
                set({ isLoading: true, error: null });
                try {
                    const response = await authService.login(data);
                    localStorage.setItem('auth_token', response.token);
                    set({
                        user: response.user,
                        token: response.token,
                        isAuthenticated: true,
                        isLoading: false
                    });
                } catch (error: unknown) {
                    set({
                        error: (error as any).response?.data?.error?.message || (error as any).response?.data?.message || 'Login failed',
                        isLoading: false
                    });
                    throw error;
                }
            },

            register: async (data: RegisterData) => {
                set({ isLoading: true, error: null });
                try {
                    const response = await authService.register(data);
                    localStorage.setItem('auth_token', response.token);
                    set({
                        user: response.user,
                        token: response.token,
                        isAuthenticated: true,
                        isLoading: false
                    });
                } catch (error: unknown) {
                    set({
                        error: (error as any).response?.data?.error?.message || (error as any).response?.data?.message || 'Registration failed',
                        isLoading: false
                    });
                    throw error;
                }
            },

            updateProfile: async (data: { name: string }) => {
                set({ isLoading: true, error: null });
                try {
                    const response = await authService.updateProfile(data);
                    set((state) => ({
                        user: { ...state.user, ...response.user },
                        isLoading: false
                    }));
                } catch (error: unknown) {
                    set({
                        error: (error as any).response?.data?.error?.message || 'Failed to update profile',
                        isLoading: false
                    });
                    throw error;
                }
            },

            logout: () => {
                authService.logout();
                set({ user: null, token: null, isAuthenticated: false });
            },

            initializeAuth: async () => {
                const token = localStorage.getItem('auth_token');
                if (!token) {
                    set({ isAuthenticated: false, isLoading: false });
                    return;
                }

                set({ isLoading: true });
                try {
                    const user = await authService.getCurrentUser();
                    set({ user, token, isAuthenticated: true, isLoading: false });
                } catch {
                    authService.logout();
                    set({ user: null, token: null, isAuthenticated: false, isLoading: false });
                }
            },

            clearError: () => set({ error: null }),
        }),
        {
            name: 'auth-storage',
            version: 1, // Busts old localStorage cache
            partialize: (state) => ({ token: state.token }),
        }
    )
);
